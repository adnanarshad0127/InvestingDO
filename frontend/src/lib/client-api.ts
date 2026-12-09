"use client";

/** Calls made from the BROWSER. They go through /api-proxy (see next.config.ts) so the login cookie belongs to this site. */

export class ClientApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type FastApiDetail = string | { loc?: (string | number)[]; msg?: string }[];

/** Turns the validator's technical wording into something a visitor can act on. */
function friendly(msg: string): string {
  const min = msg.match(/at least (\d+) character/i);
  if (min) return `Use at least ${min[1]} characters.`;
  const max = msg.match(/at most (\d+) character/i);
  if (max) return `Use no more than ${max[1]} characters.`;
  if (/valid email/i.test(msg)) return "That email address does not look right.";
  if (/field required/i.test(msg)) return "This field is required.";
  return msg;
}

function describe(detail: FastApiDetail | undefined, fallback: string): { message: string; fields: Record<string, string> } {
  if (typeof detail === "string") return { message: detail, fields: {} };
  if (Array.isArray(detail)) {
    const fields: Record<string, string> = {};
    const messages: string[] = [];
    for (const d of detail) {
      const field = String(d.loc?.[d.loc.length - 1] ?? "");
      const msg = friendly((d.msg ?? "Invalid value").replace(/^Value error, /, ""));
      if (field && field !== "body" && !(field in fields)) fields[field] = msg;
      messages.push(msg);
    }
    return { message: messages[0] ?? fallback, fields };
  }
  return { message: fallback, fields: {} };
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(`/api-proxy${path}`, {
      credentials: "same-origin",
      ...rest,
      headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ClientApiError("Could not reach the server. Check your connection and try again.", 0);
  }
  if (res.status === 204) return undefined as T;
  let body: { detail?: FastApiDetail } | T | null = null;
  try {
    body = await res.json();
  } catch {
    /* empty or not JSON */
  }
  if (!res.ok) {
    const { message, fields } = describe((body as { detail?: FastApiDetail } | null)?.detail, "Something went wrong. Please try again.");
    throw new ClientApiError(message, res.status, fields);
  }
  return body as T;
}
