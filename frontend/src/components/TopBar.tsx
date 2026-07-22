import { MoonIcon, RouteIcon, SunIcon } from "./icons";
import type { Theme } from "../lib/hooks";

interface TopBarProps {
  theme: Theme;
  onToggleTheme: () => void;
  ready: boolean | null;
}

export function TopBar({ theme, onToggleTheme, ready }: TopBarProps) {
  const online = ready !== false;
  const dot = ready === false ? "var(--cat-debt_collection)" : "var(--rm-signal)";
  const statusText = ready === false ? "offline" : ready === null ? "connecting" : "on-device";

  return (
    <header className="flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
      <div className="flex items-center gap-2.5">
        <span style={{ color: "var(--rm-signal)" }}>
          <RouteIcon size={20} />
        </span>
        <span
          className="rm-display text-[1.25rem]"
          style={{ fontWeight: 700, letterSpacing: "-0.03em" }}
        >
          RouteMind
        </span>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2" title="Complaints are processed on this machine and never stored.">
          <span className="relative flex h-2 w-2">
            {online && (
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-60"
                style={{ background: dot, animation: "rm-pulse 2.4s var(--rm-ease) infinite" }}
              />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: dot }} />
          </span>
          <span
            className="text-[0.72rem] font-medium tracking-[0.14em] uppercase"
            style={{ color: "var(--rm-ink-2)" }}
          >
            {statusText}
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="grid h-8 w-8 place-items-center rounded-full transition-colors"
          style={{ color: "var(--rm-ink-2)" }}
        >
          {theme === "dark" ? <SunIcon size={17} /> : <MoonIcon size={17} />}
        </button>
      </div>
    </header>
  );
}
