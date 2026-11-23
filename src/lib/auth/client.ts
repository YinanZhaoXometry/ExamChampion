"use client";

import { createAuthClient } from "better-auth/react";

// 浏览器端唯一鉴权客户端（AD-4）。服务端逻辑不得使用本文件。
export const authClient = createAuthClient();
