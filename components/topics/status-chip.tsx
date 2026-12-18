import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type TopicStatus } from "@/lib/topics";
import { cn } from "@/lib/utils";

const STYLES: Record<TopicStatus, string> = {
  NOT_STARTED: "bg-muted text-muted-foreground",
  IN_PROGRESS: "bg-accent text-primary",
  LEARNT: "bg-success-soft text-[#4f6b45]",
  MASTERED: "bg-success text-success-foreground",
};

export function StatusChip({ status, className }: { status: TopicStatus; className?: string }) {
  return (
    <Badge data-status={status} className={cn(STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
