// app/components/ui/ProgressBar.tsx
import { twMerge } from "tailwind-merge";

interface ProgressBarProps {
  progress: number;
  total?: number;
  className?: string;
  colorClass?: string;
  trackClass?: string;
}

export function ProgressBar({ 
  progress, 
  total = 100, 
  className, 
  colorClass = "bg-brand", 
  trackClass = "bg-ink/10" 
}: ProgressBarProps) {
  const safeTotal = total > 0 ? total : 100;
  // Show 0% when unstarted, otherwise enforce a 4% minimum so non-zero progress is always visible
  const percentage =
    progress <= 0
      ? 0
      : Math.min(Math.max((progress / safeTotal) * 100, 4), 100);

  return (
    <div className={twMerge("h-2 w-full rounded-full overflow-hidden", trackClass, className)}>
      <div 
        className={twMerge("h-full rounded-full transition-all duration-1000 ease-out", colorClass)} 
        style={{ width: `${percentage}%` }} 
      />
    </div>
  );
}
