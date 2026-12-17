import { Badge } from "@/components/ui/badge";
import { statusLabel } from "@/app/src/lib/format.js";

/* Status is always text plus colour, never colour alone. */
export default function StatusBadge({ status, className = "" }) {
  const tone = status === "review" ? "review" : status === "duplicate" ? "duplicate" : "matched";
  return (
    <Badge variant="outline" className={`status-badge status-badge--${tone} ${className}`.trim()}>
      <span className="status-badge-dot" aria-hidden="true" />
      {statusLabel(status)}
    </Badge>
  );
}
