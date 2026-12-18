import { cn } from "@/lib/utils";

type ProgressRingProps = {
  value: number;
  total: number;
  /** Ring diameter in px. */
  size?: number;
  label: string;
  className?: string;
};

/** A circular progress meter: "8/22" in the middle, sage arc for the done part. */
export function ProgressRing({ value, total, size = 148, label, className }: ProgressRingProps) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${total}`}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className={cn("stroke-success transition-[stroke-dashoffset] duration-700", fraction === 0 && "opacity-0")}
        />
      </svg>
      <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-3xl font-semibold tabular-nums">
          {value}
          <span className="text-lg text-muted-foreground">/{total}</span>
        </span>
        <span className="text-xs text-muted-foreground">learnt</span>
      </div>
    </div>
  );
}
