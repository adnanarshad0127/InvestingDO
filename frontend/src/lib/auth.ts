"use client";

import { api } from "@/lib/client-api";
import type { SessionUser } from "@/lib/api";

export const fetchSession = () => api<SessionUser | null>("/auth/session");
export const login = (email: string, password: string) => api<SessionUser>("/auth/login", { method: "POST", json: { email, password } });
export const register = (email: string, password: string, source: string) =>
  api<SessionUser>("/auth/register", { method: "POST", json: { email, password, source } });
export const logout = () => api<void>("/auth/logout", { method: "POST" });
