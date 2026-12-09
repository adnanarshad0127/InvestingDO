"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchSession, logout as doLogout } from "@/lib/auth";
import type { SessionUser } from "@/lib/api";

type State = { user: SessionUser | null; loading: boolean };

/** Who is logged in? Asked once per page view from the browser so pages themselves stay cacheable. */
export function useAuth() {
  const router = useRouter();
  const [state, setState] = useState<State>({ user: null, loading: true });

  useEffect(() => {
    let alive = true;
    fetchSession()
      .then((user) => alive && setState({ user, loading: false }))
      .catch(() => alive && setState({ user: null, loading: false }));
    return () => {
      alive = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await doLogout();
    } finally {
      setState({ user: null, loading: false });
      router.push("/");
      router.refresh(); // locked pages re-check the login cookie
    }
  }, [router]);

  return { ...state, logout };
}
