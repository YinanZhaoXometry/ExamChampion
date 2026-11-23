"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/lib/auth";
import { createQuestion, getQuestionForUser } from "@/features/bank";

import { DEFAULT_BOOK_NAME } from "./constants";
import { getDefaultBook } from "./queries";
import { revalidateKeys } from "./revalidate-keys";
import { bookItems, books } from "./schema";

/**
 * book 動作層（AD-1 / spec B3/B4）：全部 mutation 走 Server Action。
 * - addToBook：批量導入，unique(book_id, question_id) 衝突吞掉（冪等去重）。
 * - removeFromBook：只刪 book_items 行（FR-15）——questions/attempts 不動
 *   （AD-8 append-only；對 questions 的 FK 為 RESTRICT，DB 層兜底）。
 * - importManual：組合 bank.createQuestion（AD-9 唯一寫入口，origin/uploader/
 *   status 由其服務端裁定；share 用戶選擇透傳、缺省私人——FR-34）+ book_items
 *   插入；本文件**沒有**任何 insert questions 路徑。
 * - getOrCreateDefaultBook：首訪自動建默認本（spec B2）；**不調 revalidatePath**
 *   ——/book 頁首屏渲染期間調用（Next 不允許渲染期失效緩存），且首建時
 *   讀方就是調用方自身。
 */

const DEFAULT_BOOK_MAX_IMPORT = 100;

const addToBookInputSchema = z.object({
  bookId: z.uuid().optional(),
  questionIds: z.array(z.uuid()).min(1).max(DEFAULT_BOOK_MAX_IMPORT),
});

export type AddToBookInput = z.input<typeof addToBookInputSchema>;

export type AddToBookResult =
  | { ok: true; added: number }
  | { ok: false; error: string };

export async function addToBook(
  input: AddToBookInput,
): Promise<AddToBookResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = addToBookInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "導入數據不正確，請重試" };
  }
  const { bookId, questionIds } = parsed.data;

  try {
    // bookId 未傳 → 默認本（首訪自動建，spec B2）。
    const book = bookId
      ? await getBookForUser(userId, bookId)
      : await getOrCreateDefaultBook();
    if (!book) return { ok: false, error: "學習本不存在" };

    // 只收錄對本人可見的題（AD-11 userId 謂詞：防把他人 private 題 id 塞進本）。
    const visibleChecks = await Promise.all(
      questionIds.map((id) => getQuestionForUser(userId, id)),
    );
    const visibleIds = visibleChecks
      .map((q) => q?.id)
      .filter((id): id is string => typeof id === "string");
    if (visibleIds.length === 0) {
      return { ok: false, error: "沒有可導入的題目" };
    }

    const inserted = await db
      .insert(bookItems)
      .values(visibleIds.map((questionId) => ({ bookId: book.id, questionId })))
      // 冪等去重（ticket 01 驗收項）：已在本中的題靜默跳過。
      .onConflictDoNothing()
      .returning({ questionId: bookItems.questionId });

    revalidatePath(revalidateKeys.book);
    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.home);
    return { ok: true, added: inserted.length };
  } catch (error) {
    console.error("[book] addToBook failed:", error);
    return { ok: false, error: "導入學習本失敗，請重試" };
  }
}

const removeFromBookInputSchema = z.object({
  bookId: z.uuid().optional(),
  questionId: z.uuid(),
});

export type RemoveFromBookInput = z.input<typeof removeFromBookInputSchema>;

export type RemoveFromBookResult =
  | { ok: true }
  | { ok: false; error: string };

export async function removeFromBook(
  input: RemoveFromBookInput,
): Promise<RemoveFromBookResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = removeFromBookInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "移出數據不正確，請重試" };
  }
  const { bookId, questionId } = parsed.data;

  try {
    const book = bookId
      ? await getBookForUser(userId, bookId)
      : await getDefaultBook(userId);
    if (!book) return { ok: false, error: "學習本不存在" };

    // FR-15 / spec B4：刪除範圍僅 book_items 引用行——question 與 attempts 不動。
    await db
      .delete(bookItems)
      .where(
        and(
          eq(bookItems.bookId, book.id),
          eq(bookItems.questionId, questionId),
        ),
      );

    revalidatePath(revalidateKeys.book);
    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.home);
    return { ok: true };
  } catch (error) {
    console.error("[book] removeFromBook failed:", error);
    return { ok: false, error: "移出學習本失敗，請重試" };
  }
}

const importManualInputSchema = z.object({
  title: z.string().trim().min(1, "標題不可為空").max(120),
  bodyMd: z.string().trim().min(1, "題幹不可為空"),
  answerMd: z.string().trim().min(1, "答案不可為空"),
  analysisMd: z.string().trim().optional(),
  tagIds: z.array(z.uuid()).max(20).optional(),
  /** FR-34（epic-08 spec B2/B3）：公開/私人為用戶選擇，缺省私人。 */
  share: z.enum(["private", "public"]).optional(),
});

export type ImportManualInput = z.input<typeof importManualInputSchema>;

export type ImportManualResult =
  | { ok: true; questionId: string }
  | { ok: false; error: string };

export async function importManual(
  input: ImportManualInput,
): Promise<ImportManualResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };

  const parsed = importManualInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "輸入格式不正確，請檢查必填欄位",
    };
  }

  try {
    // AD-9 唯一寫入口：題目行由 bank.createQuestion 創建（origin/uploader/status
    // 服務端裁定；share 用戶選擇透傳，缺省 'private'——FR-34，epic-08 spec B2）。
    const created = await createQuestion({
      title: parsed.data.title,
      bodyMd: parsed.data.bodyMd,
      answerMd: parsed.data.answerMd,
      analysisMd: parsed.data.analysisMd,
      tagIds: parsed.data.tagIds,
      share: parsed.data.share,
    });
    if (!created.ok) return { ok: false, error: created.error };

    const book = await getOrCreateDefaultBook();
    const inserted = await db
      .insert(bookItems)
      .values({ bookId: book.id, questionId: created.questionId })
      .onConflictDoNothing()
      .returning({ questionId: bookItems.questionId });

    // 首錄即入默認本；併發首訪極端下 book_items 衝突視為已收錄（冪等）。
    if (inserted.length === 0) {
      return { ok: true, questionId: created.questionId };
    }

    revalidatePath(revalidateKeys.book);
    revalidatePath(revalidateKeys.home);
    return { ok: true, questionId: created.questionId };
  } catch (error) {
    console.error("[book] importManual failed:", error);
    return { ok: false, error: "手動錄入失敗，請重試" };
  }
}

const createBookInputSchema = z.object({
  name: z.string().trim().min(1, "名稱不可為空").max(60),
});

export type CreateBookInput = z.input<typeof createBookInputSchema>;

export type CreateBookResult =
  | { ok: true; bookId: string }
  | { ok: false; error: string };

export async function createBook(
  input: CreateBookInput,
): Promise<CreateBookResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };

  const parsed = createBookInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "名稱格式不正確",
    };
  }

  try {
    const [row] = await db
      .insert(books)
      .values({ userId: session.user.id, name: parsed.data.name })
      .returning({ id: books.id });
    revalidatePath(revalidateKeys.book);
    return { ok: true, bookId: row.id };
  } catch (error) {
    console.error("[book] createBook failed:", error);
    return { ok: false, error: "建立學習本失敗，請重試" };
  }
}

/**
 * 首訪自動建默認本「我的學習本」（spec B2）。查找 + 缺省插入，不在本函數內
 * revalidate（渲染期調用見文件頭註記）；極端併發首訪可能建出同名兩本——
 * spec B1 未約束唯一性，v1 單賬號家庭風險可忽略（查詢取第一本）。
 */
export async function getOrCreateDefaultBook(): Promise<{ id: string; name: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("getOrCreateDefaultBook 需要已登入會話");
  const userId = session.user.id;

  const [existing] = await db
    .select({ id: books.id, name: books.name })
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.name, DEFAULT_BOOK_NAME)))
    .limit(1);
  if (existing) return existing;

  const [row] = await db
    .insert(books)
    .values({ userId, name: DEFAULT_BOOK_NAME })
    .returning({ id: books.id, name: books.name });
  return row;
}

/** 內部：userId 謂詞內取單本（非本人 bookId 一律視為不存在）。 */
async function getBookForUser(
  userId: string,
  bookId: string,
): Promise<{ id: string } | null> {
  const [row] = await db
    .select({ id: books.id })
    .from(books)
    .where(and(eq(books.id, bookId), eq(books.userId, userId)))
    .limit(1);
  return row ?? null;
}
