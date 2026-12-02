import { useCallback, useEffect, useState } from "react";

import {
  CalendarDays,
  Clock3,
  Download,
  RefreshCw,
  Search,
  UserCheck,
} from "lucide-react";

import { getAttendancesPaginated } from "../api/attendances.api";

import AttendanceDetailModal from "../components/AttendanceDetailModal";

import AttendanceTable from "../components/AttendanceTable";

import type { Attendance, AttendancePaginationMeta } from "../types/attendance.types";

import PageHeader from "../../../components/common/PageHeader";
import StatCard from "../../../components/common/StatCard";
import PaginationBar from "../../../components/common/PaginationBar";
import { downloadCsv } from "../../../utils/csv";
import { getErrorMessage } from "../../../utils/errors";
import { formatDate, formatDateTime, formatShiftTime } from "../../../utils/formatters";

type StatusFilter = "all" | "present" | "late";

export default function AttendancePage() {
  const [items, setItems] = useState<Attendance[]>([]);

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const [limit, setLimit] = useState(10);

  const [appliedSearch, setAppliedSearch] = useState("");

  const [pagination, setPagination] = useState<AttendancePaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
    summary: {
      totalRecords: 0,
      present: 0,
      late: 0,
      incomplete: 0,
    },
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [dateFilter, setDateFilter] = useState("");

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);

  const loadAttendances = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getAttendancesPaginated({
        page,
        limit,
        ...(appliedSearch && {
          search: appliedSearch,
        }),
        ...(statusFilter !== "all" && {
          status: statusFilter,
        }),
        ...(dateFilter && {
          date: dateFilter,
        }),
      });

      setItems(result.data);
      setPagination(result.meta);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load attendance records."));
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, appliedSearch, statusFilter, dateFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadAttendances();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadAttendances]);

  function handleSearchSubmit() {
    const nextSearch = search.trim();

    if (page === 1 && nextSearch === appliedSearch) {
      void loadAttendances();
      return;
    }

    setPage(1);
    setAppliedSearch(nextSearch);
  }

  function handleExportCsv() {
    downloadCsv(
      `syntime-attendance-${dateFilter || "all"}.csv`,
      [
        "Employee ID",
        "Employee Name",
        "Work Date",
        "Shift",
        "Office",
        "Check In",
        "Check Out",
        "Status",
        "Check-in Distance (m)",
      ],
      items.map((item) => {
        const emp = item.schedule?.employee;
        const fullName = emp
          ? [emp.firstName, emp.lastName].filter(Boolean).join(" ")
          : "Employee";
        const shiftLabel = item.schedule?.shift
          ? `${item.schedule.shift.name} (${formatShiftTime(
              item.schedule.shift.startTime
            )}-${formatShiftTime(item.schedule.shift.endTime)})`
          : "-";

        return [
          emp?.employeeNumber ?? "-",
          fullName,
          item.schedule?.workDate ? formatDate(item.schedule.workDate) : "-",
          shiftLabel,
          item.schedule?.office?.name ?? "-",
          item.checkInAt ? formatDateTime(item.checkInAt) : "-",
          item.checkOutAt ? formatDateTime(item.checkOutAt) : "-",
          item.status,
          item.checkInDistanceMeters ?? "-",
        ];
      })
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workforce Tracking"
        title="Attendance"
        description="Monitor employee attendance, clock activity, and location validation."
        actions={
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="secondary-button button-with-icon"
              onClick={handleExportCsv}
              disabled={items.length === 0}
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              className="ghost-button button-with-icon"
              onClick={() => void loadAttendances()}
              disabled={isLoading}
            >
              <RefreshCw size={15} className={isLoading ? "spin" : ""} />
              <span>Refresh</span>
            </button>
          </div>
        }
      />

      <section className="mini-stat-grid">
        <StatCard
          label="Total Records"
          value={pagination.summary.totalRecords}
          icon={<CalendarDays size={18} />}
          tone="primary"
        />

        <StatCard
          label="Present"
          value={pagination.summary.present}
          icon={<UserCheck size={18} />}
          tone="success"
        />

        <StatCard
          label="Late Arrival"
          value={pagination.summary.late}
          icon={<Clock3 size={18} />}
          tone="warning"
        />

        <StatCard
          label="Incomplete"
          value={pagination.summary.incomplete}
          tone="neutral"
        />
      </section>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      <section className="panel-card">
        <div className="attendance-toolbar">
          <div className="employee-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearchSubmit();
                }
              }}
              placeholder="Search employee..."
            />
          </div>

          <button
            type="button"
            className="ghost-button button-with-icon"
            onClick={handleSearchSubmit}
          >
            <Search size={15} />
            Search
          </button>

          <select
            className="attendance-filter"
            value={statusFilter}
            onChange={(event) => {
              setPage(1);

              setStatusFilter(event.target.value as StatusFilter);
            }}
          >
            <option value="all">All Status</option>

            <option value="present">Present</option>

            <option value="late">Late</option>
          </select>

          <input
            type="date"
            className="attendance-filter"
            value={dateFilter}
            onChange={(event) => {
              setPage(1);

              setDateFilter(event.target.value);
            }}
          />
        </div>

        <div className="panel-content">
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading attendance records...</p>
            </div>
          ) : (
            <AttendanceTable items={items} onView={setSelectedAttendance} />
          )}
        </div>

        <PaginationBar
          page={pagination.page}
          limit={limit}
          total={pagination.total}
          totalPages={pagination.totalPages}
          hasPreviousPage={pagination.hasPreviousPage}
          hasNextPage={pagination.hasNextPage}
          isLoading={isLoading}
          label="records"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>

      {selectedAttendance && (
        <AttendanceDetailModal
          attendance={selectedAttendance}
          onClose={() => setSelectedAttendance(null)}
        />
      )}
    </div>
  );
}
