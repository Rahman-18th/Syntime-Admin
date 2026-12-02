import { useCallback, useEffect, useState } from "react";

import {
  CalendarDays,
  CalendarRange,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";

import {
  createBulkSchedules,
  createSchedule,
  getSchedulesPaginated,
  updateSchedule,
} from "../api/schedule.api";

import { getEmployees } from "../../employees/api/employee.api";
import { getOffices, getShifts } from "../../master-data/api/master-data.api";

import BulkScheduleModal from "../components/BulkScheduleModal";
import ScheduleFormModal from "../components/ScheduleFormModal";

import type { Employee } from "../../employees/types/employee.types";
import type { Office, Shift } from "../../master-data/types/master-data.types";
import type {
  BulkSchedulePayload,
  Schedule,
  SchedulePaginationMeta,
  SchedulePayload,
  ScheduleStatus,
} from "../types/schedule.types";

import { useToast } from "../../../components/toast/useToast";

import PageHeader from "../../../components/common/PageHeader";
import PaginationBar from "../../../components/common/PaginationBar";
import StatCard from "../../../components/common/StatCard";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDate, formatShiftTime } from "../../../utils/formatters";
import { getErrorMessage } from "../../../utils/errors";
import { useAuth } from "../../auth/context/useAuth";

type StatusFilter = "all" | ScheduleStatus;

export default function SchedulePage() {
  const { showToast } = useToast();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission("master_data.create");
  const canUpdate = hasPermission("master_data.update");

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState<SchedulePaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
    summary: {
      totalRecords: 0,
      scheduled: 0,
      off: 0,
      holiday: 0,
    },
  });

  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReferenceData = useCallback(async () => {
    try {
      const [employeeData, shiftData, officeData] = await Promise.all([
        getEmployees(),
        getShifts(),
        getOffices(),
      ]);
      setEmployees(employeeData);
      setShifts(shiftData);
      setOffices(officeData);
    } catch {
      // Handled gracefully when opening modals
    }
  }, []);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getSchedulesPaginated({
        page,
        limit,
        ...(appliedSearch && { search: appliedSearch }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(startDateFilter && { startDate: startDateFilter }),
        ...(endDateFilter && { endDate: endDateFilter }),
      });

      setSchedules(result.data);
      setPagination(result.meta);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load schedules."));
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, appliedSearch, statusFilter, startDateFilter, endDateFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReferenceData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadReferenceData]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSchedules();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadSchedules]);

  function handleSearchSubmit() {
    const nextSearch = search.trim();
    if (page === 1 && nextSearch === appliedSearch) {
      void loadSchedules();
      return;
    }
    setPage(1);
    setAppliedSearch(nextSearch);
  }

  function openCreate() {
    setSelectedSchedule(null);
    setModalOpen(true);
  }

  function openEdit(schedule: Schedule) {
    setSelectedSchedule(schedule);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedSchedule(null);
  }

  async function saveSchedule(payload: SchedulePayload) {
    setIsSubmitting(true);

    try {
      const isEditing = Boolean(selectedSchedule);

      if (selectedSchedule) {
        await updateSchedule(selectedSchedule.id, payload);
      } else {
        await createSchedule(payload);
      }

      closeModal();
      await loadSchedules();

      showToast({
        type: "success",
        title: isEditing ? "Schedule updated" : "Schedule created",
        message: isEditing
          ? "Schedule information was updated successfully."
          : "New schedule was created successfully.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Schedule save failed",
        message: getErrorMessage(err, "Failed to save schedule."),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function saveBulkSchedules(payload: BulkSchedulePayload) {
    setIsSubmitting(true);

    try {
      const result = await createBulkSchedules(payload);
      setBulkModalOpen(false);
      await loadSchedules();

      showToast({
        type: "success",
        title: "Schedules generated",
        message: `Created ${result.createdCount} schedule(s), skipped ${result.skippedCount} existing date(s).`,
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Bulk generation failed",
        message: getErrorMessage(err, "Failed to generate schedules."),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workforce Scheduling"
        title="Schedule Management"
        description="Assign employee work dates, shifts, and office locations."
        actions={
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="ghost-button button-with-icon"
              onClick={() => void loadSchedules()}
              disabled={isLoading}
            >
              <RefreshCw size={15} className={isLoading ? "spin" : ""} />
              <span>Refresh</span>
            </button>

            {canCreate && (
              <>
                <button
                  type="button"
                  className="secondary-button button-with-icon"
                  onClick={() => setBulkModalOpen(true)}
                >
                  <CalendarRange size={16} />
                  <span>Bulk Generate</span>
                </button>

                <button
                  type="button"
                  className="primary-button button-with-icon"
                  onClick={openCreate}
                >
                  <Plus size={16} />
                  <span>New Schedule</span>
                </button>
              </>
            )}
          </div>
        }
      />

      <section className="dashboard-bento-grid">
        <StatCard
          label="Total Schedules"
          value={pagination.summary.totalRecords}
          icon={<CalendarDays size={18} />}
          tone="primary"
        />

        <StatCard
          label="Scheduled"
          value={pagination.summary.scheduled}
          tone="success"
        />

        <StatCard
          label="Off Duty"
          value={pagination.summary.off}
          tone="neutral"
        />

        <StatCard
          label="Holiday"
          value={pagination.summary.holiday}
          tone="warning"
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
        <div className="schedule-toolbar">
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
              placeholder="Search employee name or ID..."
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
            <option value="scheduled">Scheduled</option>
            <option value="off">Off Duty</option>
            <option value="holiday">Holiday</option>
            <option value="leave">Leave</option>
            <option value="permission">Permission</option>
          </select>

          <input
            type="date"
            className="attendance-filter"
            value={startDateFilter}
            aria-label="Filter from date"
            onChange={(event) => {
              setPage(1);
              setStartDateFilter(event.target.value);
            }}
          />

          <input
            type="date"
            className="attendance-filter"
            value={endDateFilter}
            aria-label="Filter to date"
            onChange={(event) => {
              setPage(1);
              setEndDateFilter(event.target.value);
            }}
          />
        </div>

        <div className="panel-content">
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading schedules...</p>
            </div>
          ) : (
            <ScheduleTable
              items={schedules}
              canUpdate={canUpdate}
              onEdit={openEdit}
            />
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
          label="schedules"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>

      {modalOpen && (
        <ScheduleFormModal
          key={selectedSchedule ? selectedSchedule.id : "new-schedule"}
          schedule={selectedSchedule}
          employees={employees}
          shifts={shifts}
          offices={offices}
          isSubmitting={isSubmitting}
          onClose={closeModal}
          onSubmit={saveSchedule}
        />
      )}

      {bulkModalOpen && (
        <BulkScheduleModal
          employees={employees}
          shifts={shifts}
          offices={offices}
          isSubmitting={isSubmitting}
          onClose={() => !isSubmitting && setBulkModalOpen(false)}
          onSubmit={saveBulkSchedules}
        />
      )}
    </div>
  );
}

function ScheduleTable({
  items,
  canUpdate,
  onEdit,
}: {
  items: Schedule[];
  canUpdate: boolean;
  onEdit: (schedule: Schedule) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <CalendarDays size={28} />
        <h3>No schedules found</h3>
        <p>Try adjusting filters or create schedules for your employees.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Employee</th>
            <th>Shift</th>
            <th>Office</th>
            <th>Status</th>
            <th>Attendance</th>
            {canUpdate && <th className="table-action-column">Action</th>}
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{formatDate(item.workDate)}</td>

              <td>
                <strong>{item.employee.employeeNumber}</strong>
                <div>
                  {item.employee.firstName}
                  {item.employee.lastName ? ` ${item.employee.lastName}` : ""}
                </div>
              </td>

              <td>
                <strong>{item.shift.name}</strong>
                <div>
                  {formatShiftTime(item.shift.startTime)}
                  {" - "}
                  {formatShiftTime(item.shift.endTime)}
                </div>
              </td>

              <td>{item.office.name}</td>

              <td>
                <StatusBadge status={item.status} />
              </td>

              <td>
                {item.attendance ? (
                  <StatusBadge status={item.attendance.status} />
                ) : (
                  <span style={{ color: "var(--text-muted)" }}>-</span>
                )}
              </td>

              {canUpdate && (
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="table-action-button"
                      onClick={() => onEdit(item)}
                      title="Edit schedule"
                    >
                      <Pencil size={15} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
