"use client";

const MODES = ["light", "dark", "mono"] as const;
type Mode = (typeof MODES)[number];

const ICONS: Record<Mode, React.ReactNode> = {
  light: (
    <>
      <circle cx="8" cy="8" r="3.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 1.3v1.7M8 13v1.7M1.3 8H3M13 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M3.3 12.7l1.2-1.2M11.5 4.5l1.2-1.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  ),
  dark: (
    <>
      <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor" />
    </>
  ),
  mono: <circle cx="8" cy="8" r="6" fill="currentColor" />,
};

export default function ThemeToggle() {
  const cycle = () => {
    const root = document.documentElement;
    const current = MODES.includes(root.dataset.mode as Mode)
      ? (root.dataset.mode as Mode)
      : "light";
    const next = MODES[(MODES.indexOf(current) + 1) % MODES.length];

    root.dataset.mode = next;
    try {
      localStorage.setItem("mode", next);
    } catch {
      /* storage can be unavailable */
    }
  };

  return (
    <button id="tg" aria-label="Color mode" onClick={cycle}>
      {MODES.map((mode) => (
        <svg key={mode} className={`mode-icon ${mode}`} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          {ICONS[mode]}
        </svg>
      ))}
    </button>
  );
}
