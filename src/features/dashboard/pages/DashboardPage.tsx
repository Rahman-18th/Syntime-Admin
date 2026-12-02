import { useEffect, useState } from "react";

import {
  Banknote,
  BellRing,
  Clock3,
  FileClock,
  RefreshCw,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";

import { getAdminDashboard } from "../api/dashboard.api";

import type {
  AdminDashboard,
  RecentAttendance,
  RecentRequest,
} from "../types/dashboard.types";

import PageHeader from "../../../components/common/PageHeader";
import StatCard from "../../../components/common/StatCard";
import StatusBadge from "../../../components/common/StatusBadge";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatPeriod,
} from "../../../utils/formatters";
import { getErrorMessage } from "../../../utils/errors";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadDashboard();
  }, []);

  async function loadDashboard() {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminDashboard();

      setDashboard(data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard."));
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading && !dashboard) {
    return (
      <div className="page-stack">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="page-stack">
        <div className="error-banner">
          <span>{error ?? "Dashboard data is unavailable."}</span>
        </div>

        <button
          type="button"
          className="primary-button button-with-icon"
          onClick={() => void loadDashboard()}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workspace Overview"
        title="Dashboard"
        description={`Real-time workforce & attendance overview for ${formatPeriod(
          dashboard.period.month,
          dashboard.period.year
        )}.`}
        actions={
          <button
            type="button"
            className="ghost-button button-with-icon"
            onClick={() => void loadDashboard()}
            disabled={isLoading}
          >
            <RefreshCw size={15} className={isLoading ? "spin" : ""} />
            <span>Refresh</span>
          </button>
        }
      />

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      {/* Bento Grid Top Metrics */}
      <section className="dashboard-bento-grid">
        <StatCard
          label="Total Employees"
          value={dashboard.employees.total}
          icon={<UsersRound size={19} />}
          tone="primary"
          description={`${dashboard.employees.active} active · ${dashboard.employees.inactive} inactive`}
        />

        <StatCard
          label="Present Today"
          value={dashboard.attendance.presentToday}
          icon={<UserRoundCheck size={19} />}
          tone="success"
          description={`${dashboard.attendance.totalCheckedInToday} checked in`}
        />

        <StatCard
          label="Late Today"
          value={dashboard.attendance.lateToday}
          icon={<Clock3 size={19} />}
          tone="warning"
          description="Flagged as late arrival"
        />

        <StatCard
          label="Pending Requests"
          value={dashboard.requests.pending}
          icon={<FileClock size={19} />}
          tone="danger"
          description="Awaiting admin approval"
        />
      </section>

      {/* Secondary Operational Summaries */}
      <section className="dashboard-split-grid">
        <article className="panel-card dashboard-summary-card">
          <div className="panel-header">
            <div>
              <p className="page-eyebrow">Compensation</p>
              <h2>Monthly Payroll</h2>
            </div>
            <div
              className="stat-card-icon"
              style={{ background: "#e8f6ed", color: "#247445" }}
            >
              <Banknote size={20} />
            </div>
          </div>

          <div className="dashboard-payroll-value" style={{ margin: "14px 0 16px" }}>
            {formatCurrency(dashboard.payroll.totalTakeHomePay)}
          </div>

          <div className="dashboard-mini-grid">
            <SummaryItem label="Payslips" value={dashboard.payroll.totalPayslips} />
            <SummaryItem label="Published" value={dashboard.payroll.published} />
            <SummaryItem label="Draft" value={dashboard.payroll.draft} />
          </div>
        </article>

        <article className="panel-card dashboard-summary-card">
          <div className="panel-header">
            <div>
              <p className="page-eyebrow">Last 7 Days</p>
              <h2>Attendance Trend</h2>
            </div>
            <div
              className="stat-card-icon"
              style={{ background: "#ebf4ff", color: "#2b6cb0" }}
            >
              <BellRing size={20} />
            </div>
          </div>

          {dashboard.attendanceTrends && dashboard.attendanceTrends.length > 0 ? (
            <div className="trend-chart">
              {(() => {
                const maxTotal = Math.max(
                  1,
                  ...dashboard.attendanceTrends.map(
                    (day) => day.present + day.late + day.leave
                  )
                );
                return dashboard.attendanceTrends.map((day) => {
                  const total = day.present + day.late + day.leave;
                  const presentHeight = Math.round((day.present / maxTotal) * 100);
                  const lateHeight = Math.round((day.late / maxTotal) * 100);
                  const leaveHeight = Math.round((day.leave / maxTotal) * 100);
                  const shortDate = day.date.slice(5);

                  return (
                    <div
                      key={day.date}
                      className="trend-bar-col"
                      title={`${day.date}: ${day.present} present, ${day.late} late, ${day.leave} leave`}
                    >
                      <div className="trend-bar-track">
                        {total > 0 ? (
                          <div className="trend-bar-stack">
                            {leaveHeight > 0 && (
                              <div
                                className="trend-seg-leave"
                                style={{ height: `${leaveHeight}%` }}
                              />
                            )}
                            {lateHeight > 0 && (
                              <div
                                className="trend-seg-late"
                                style={{ height: `${lateHeight}%` }}
                              />
                            )}
                            {presentHeight > 0 && (
                              <div
                                className="trend-seg-present"
                                style={{ height: `${presentHeight}%` }}
                              />
                            )}
                          </div>
                        ) : (
                          <div className="trend-bar-empty" />
                        )}
                      </div>
                      <span className="trend-bar-label">{shortDate}</span>
                    </div>
                  );
                });
              })()}
            </div>
          ) : (
            <>
              <div
                className="dashboard-big-number"
                style={{ margin: "14px 0 10px" }}
              >
                {dashboard.announcements.published}
              </div>

              <p className="dashboard-summary-text">
                Published announcements currently broadcasted to employee mobile
                portal.
              </p>
            </>
          )}

          <div className="trend-legend">
            <span>
              <i className="trend-dot-present" /> Present
            </span>
            <span>
              <i className="trend-dot-late" /> Late
            </span>
            <span>
              <i className="trend-dot-leave" /> Leave
            </span>
            <span className="trend-legend-announcements">
              {dashboard.announcements.published} live announcements
            </span>
          </div>
        </article>
      </section>

      {/* Live Dual Feeds */}
      <section className="dashboard-feeds-grid">
        <article className="panel-card">
          <div className="panel-header" style={{ marginBottom: "16px" }}>
            <div>
              <p className="page-eyebrow">Real-time Presence</p>
              <h2>Recent Attendance</h2>
            </div>
          </div>

          <div className="panel-content">
            {dashboard.recentAttendance.length === 0 ? (
              <div className="empty-state">
                <h3>No attendance activity</h3>
                <p>Recent check-in and check-out logs will appear here.</p>
              </div>
            ) : (
              <div className="activity-feed-list">
                {dashboard.recentAttendance.map((item) => (
                  <AttendanceActivityCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header" style={{ marginBottom: "16px" }}>
            <div>
              <p className="page-eyebrow">Approval Pipeline</p>
              <h2>Recent Requests</h2>
            </div>
          </div>

          <div className="panel-content">
            {dashboard.recentRequests.length === 0 ? (
              <div className="empty-state">
                <h3>No recent requests</h3>
                <p>Employee leave and permission requests will appear here.</p>
              </div>
            ) : (
              <div className="activity-feed-list">
                {dashboard.recentRequests.map((item) => (
                  <RequestActivityCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="dashboard-summary-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function AttendanceActivityCard({ item }: { item: RecentAttendance }) {
  return (
    <div className="activity-card-modern">
      <div className="activity-employee-cell">
        <div className="activity-avatar">
          {item.employee.name.charAt(0).toUpperCase()}
        </div>

        <div className="activity-info">
          <strong className="activity-name">{item.employee.name}</strong>
          <span className="activity-meta">
            <span>{item.employee.employeeNumber}</span>
            <span>·</span>
            <span>{item.office}</span>
          </span>
          <span className="activity-time-tag">
            {formatDate(item.workDate)} · {item.checkInTime ?? "--:--"} →{" "}
            {item.checkOutTime ?? "--:--"}
          </span>
        </div>
      </div>

      <StatusBadge status={item.status} />
    </div>
  );
}

function RequestActivityCard({ item }: { item: RecentRequest }) {
  return (
    <div className="activity-card-modern">
      <div className="activity-employee-cell">
        <div className="activity-avatar">
          {item.employee.name.charAt(0).toUpperCase()}
        </div>

        <div className="activity-info">
          <strong className="activity-name">{item.employee.name}</strong>
          <span className="activity-meta">
            <span>{formatRequestType(item.type)}</span>
          </span>
          <span className="activity-time-tag">
            Submitted {formatDateTime(item.submittedAt)}
          </span>
        </div>
      </div>

      <StatusBadge status={item.status} />
    </div>
  );
}

function formatRequestType(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
