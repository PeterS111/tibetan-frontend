// app/components/lists/SegmentedProgress.tsx
export function SegmentedProgress({
  value,
  total,
  dark = false,
  label,
}: {
  value: number;
  total: number;
  dark?: boolean;
  label?: string;
}) {
  const segments = total > 16 ? 12 : Math.max(total, 1);
  const filled =
    total > 16
      ? Math.round((value / Math.max(total, 1)) * segments)
      : value;

  return (
    <div
      role="progressbar"
      aria-label={label ?? "Learning progress"}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      className="flex w-full gap-1"
    >
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 min-w-0 flex-1 rounded-full transition-colors ${
            index < filled
              ? "bg-brand"
              : dark
              ? "bg-white/20"
              : "bg-ink/10"
          }`}
        />
      ))}
    </div>
  );
}
