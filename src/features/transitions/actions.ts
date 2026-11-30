"use server";

import { productionAdapter } from "./adapters/production";
import { createTransitions } from "./engine";
import type {
  AttemptInput,
  CurateStudyBookInput,
  GuidanceOutcome,
  PrintAttemptInput,
  PrintAttemptOutcome,
  ScreenAttemptInput,
  ScreenAttemptOutcome,
  StudyBookAddInput,
  StudyBookIntakeInput,
  StudyBookRemoveInput,
  TransitionResult,
  UpdateGuidanceInput,
} from "./types";

/**
 * Learning Transition 唯一 Server Action 入口面（AD-1 / AD-8 / AD-11 / AD-12）：
 * 全站涉及掌握狀態或推薦快照聯動的學生端寫操作一律經以下三個深模塊入口進入。
 */

const transitions = createTransitions(productionAdapter);

export async function recordAttempt(
  input: ScreenAttemptInput,
): Promise<TransitionResult<ScreenAttemptOutcome>>;
export async function recordAttempt(
  input: PrintAttemptInput,
): Promise<TransitionResult<PrintAttemptOutcome>>;
export async function recordAttempt(
  input: AttemptInput,
): Promise<TransitionResult<ScreenAttemptOutcome | PrintAttemptOutcome>>;
export async function recordAttempt(
  input: AttemptInput,
): Promise<TransitionResult<ScreenAttemptOutcome | PrintAttemptOutcome>> {
  return transitions.recordAttempt(input);
}

export async function updateGuidance(
  input: UpdateGuidanceInput,
): Promise<TransitionResult<GuidanceOutcome>> {
  return transitions.updateGuidance(input);
}

export async function curateStudyBook(
  input: StudyBookAddInput,
): Promise<TransitionResult<{ bookId: string; added: number }>>;
export async function curateStudyBook(
  input: StudyBookRemoveInput,
): Promise<TransitionResult<{ bookId: string; removed: boolean }>>;
export async function curateStudyBook(
  input: StudyBookIntakeInput,
): Promise<TransitionResult<{ bookId: string; questionId: string }>>;
export async function curateStudyBook(
  input: CurateStudyBookInput,
): Promise<
  TransitionResult<
    | { bookId: string; added: number }
    | { bookId: string; removed: boolean }
    | { bookId: string; questionId: string }
  >
>;
export async function curateStudyBook(
  input: CurateStudyBookInput,
): Promise<
  TransitionResult<
    | { bookId: string; added: number }
    | { bookId: string; removed: boolean }
    | { bookId: string; questionId: string }
  >
> {
  return transitions.curateStudyBook(input);
}
