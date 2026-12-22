"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const emptySubscribe = () => () => {};

// False during server rendering and hydration, true afterwards.
const useMounted = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  if (!mounted) {
    return (
      <button
        type="button"
        className="btn btn-ghost btn-circle btn-sm"
        aria-label="Toggle theme"
        disabled
      >
        <Sun className="size-4" />
      </button>
    );
  }

  const isDark = resolvedTheme === "lifedrop-dark";

  return (
    <button
      type="button"
      className="btn btn-ghost btn-circle btn-sm"
      aria-label="Toggle dark and light theme"
      onClick={() => setTheme(isDark ? "lifedrop" : "lifedrop-dark")}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
