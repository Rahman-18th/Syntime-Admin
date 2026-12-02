import type { ReactNode } from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  description?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  tone?: "primary" | "success" | "warning" | "danger" | "neutral";
  className?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  description,
  trend,
  tone = "primary",
  className = "",
}: StatCardProps) {
  return (
    <article className={`stat-card-modern stat-card-tone-${tone} ${className}`}>
      <div className="stat-card-header">
        <span className="stat-card-label">{label}</span>
        {icon && <div className="stat-card-icon">{icon}</div>}
      </div>

      <div className="stat-card-body">
        <div className="stat-card-value">{value}</div>
        {(description || trend) && (
          <div className="stat-card-footer">
            {trend && (
              <span
                className={`stat-card-trend ${trend.isPositive ? "trend-up" : "trend-down"}`}
              >
                {trend.isPositive ? "↑" : "↓"} {trend.value}
              </span>
            )}
            {description && (
              <span className="stat-card-description">{description}</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
