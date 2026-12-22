import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/constants";

export default function StatusBadge({ status }) {
  return (
    <span
      className={`badge badge-soft whitespace-nowrap ${
        STATUS_BADGE_CLASSES[status] || "badge-neutral"
      }`}
    >
      {STATUS_LABELS[status] || status || "Unknown"}
    </span>
  );
}
