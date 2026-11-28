import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/features/auth";

/**
 * The one HTTP entry of the auth library (stage-2 PRD FR-12): every
 * `/api/auth/*` endpoint — sign-up, sign-in, sign-out, the session read. The
 * proxy leaves `/api/auth` through; nothing here is a page.
 */
export const { GET, POST } = toNextJsHandler(auth.handler);
