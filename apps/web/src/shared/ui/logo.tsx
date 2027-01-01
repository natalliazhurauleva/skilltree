export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" aria-hidden className="size-6 text-accent">
        <path
          d="M12 19v-6M12 13 6 7M12 13l6-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="19.5" r="2.5" fill="currentColor" />
        <circle cx="5.5" cy="6" r="2.5" fill="currentColor" />
        <circle cx="18.5" cy="6" r="2.5" fill="currentColor" />
      </svg>
      SkillTree
    </span>
  );
}
