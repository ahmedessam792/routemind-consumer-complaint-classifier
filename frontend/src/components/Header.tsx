import { MoonIcon, RouteIcon, ShieldIcon, SunIcon } from "./icons";
import type { Theme } from "../lib/hooks";

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  ready: boolean | null;
}

export function Header({ theme, onToggleTheme, ready }: HeaderProps) {
  return (
    <header className="border-b" style={{ borderColor: "var(--rm-hairline)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <span
            className="grid h-9 w-9 place-items-center rounded-[10px] border"
            style={{
              borderColor: "var(--rm-hairline)",
              background: "var(--rm-elevated)",
              color: "var(--rm-signal)",
            }}
          >
            <RouteIcon size={19} />
          </span>
          <div className="leading-none">
            <div
              className="text-[1.35rem] font-semibold tracking-[-0.01em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              RouteMind
            </div>
            <div className="rm-eyebrow mt-1">Consumer Complaint Routing</div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <PrivacyPill ready={ready} />
          <button
            className="rm-btn rm-btn-ghost !px-2.5 !py-2.5"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
}

function PrivacyPill({ ready }: { ready: boolean | null }) {
  const online = ready === true;
  const color = ready === false ? "var(--cat-debt_collection)" : "var(--rm-signal)";
  const label =
    ready === false ? "model offline" : ready === null ? "connecting" : "local · private";

  return (
    <span
      className="hidden items-center gap-2 rounded-full border px-3 py-1.5 sm:inline-flex"
      style={{ borderColor: "var(--rm-hairline)", background: "var(--rm-elevated)" }}
      title="Complaints are processed on this machine and never stored."
    >
      <span className="relative grid place-items-center" style={{ color }}>
        <ShieldIcon size={14} />
      </span>
      <span className="rm-eyebrow" style={{ color: "var(--rm-ink-2)" }}>
        {label}
      </span>
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: color, boxShadow: online ? `0 0 0 3px ${"var(--rm-signal-weak)"}` : "none" }}
      />
    </span>
  );
}
