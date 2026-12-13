export function JourneyStatusMarker({ label }: { label?: string }) {
  if (!label) return null;
  const style =
    label === "IN PROGRESS"
      ? "progress"
      : label === "COMING SOON"
        ? "coming-soon"
        : null;
  return (
    <span
      className={style ? "journey-status-text" : "journey-new-badge"}
      data-journey-status={style ?? undefined}
    >
      {label}
    </span>
  );
}
