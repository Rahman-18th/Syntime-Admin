export interface StatusBadgeProps {
  status?: string | null;
  label?: string;
  className?: string;
}

export default function StatusBadge({
  status,
  label,
  className = "",
}: StatusBadgeProps) {
  const normalized = (status ?? "").toLowerCase().trim();

  let tone: "success" | "warning" | "danger" | "info" | "neutral" = "neutral";

  if (
    ["present", "approved", "published", "active", "success", "read"].includes(
      normalized
    )
  ) {
    tone = "success";
  } else if (
    ["late", "pending", "draft", "warning", "important", "unread"].includes(normalized)
  ) {
    tone = "warning";
  } else if (
    [
      "absent",
      "rejected",
      "inactive",
      "failed",
      "danger",
      "urgent",
      "disabled",
    ].includes(normalized)
  ) {
    tone = "danger";
  } else if (
    [
      "scheduled",
      "info",
      "leave",
      "permission",
      "attendance_correction",
      "request_review",
      "manual",
      "payroll",
    ].includes(normalized)
  ) {
    tone = "info";
  } else if (["off", "holiday", "neutral", "none", "incomplete"].includes(normalized)) {
    tone = "neutral";
  }

  const displayLabel =
    label ??
    (status && status.trim()
      ? status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())
      : "Unknown");

  return (
    <span className={`status-badge-modern status-badge-${tone} ${className}`}>
      <span className="status-badge-dot" />
      <span>{displayLabel}</span>
    </span>
  );
}
