import { useMemo, useState } from "react";
import { CalendarRange, X } from "lucide-react";

import Modal from "../../../components/common/Modal";
import type { Employee } from "../../employees/types/employee.types";
import type { Office, Shift } from "../../master-data/types/master-data.types";
import type { BulkSchedulePayload, ScheduleStatus } from "../types/schedule.types";

interface BulkScheduleModalProps {
  employees: Employee[];
  shifts: Shift[];
  offices: Office[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: BulkSchedulePayload) => Promise<void>;
}

const WEEKDAY_OPTIONS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

export default function BulkScheduleModal({
  employees,
  shifts,
  offices,
  isSubmitting,
  onClose,
  onSubmit,
}: BulkScheduleModalProps) {
  const activeEmployees = useMemo(
    () => employees.filter((e) => e.status === "active"),
    [employees]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [shiftId, setShiftId] = useState(shifts[0]?.id ?? "");
  const [officeId, setOfficeId] = useState(offices[0]?.id ?? "");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [status, setStatus] = useState<ScheduleStatus>("scheduled");

  const departments = useMemo(() => {
    const map = new Map<string, string>();
    for (const emp of activeEmployees) {
      if (emp.department) {
        map.set(emp.department.id, emp.department.name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [activeEmployees]);

  const filteredEmployees = useMemo(() => {
    if (departmentFilter === "all") {
      return activeEmployees;
    }
    return activeEmployees.filter(
      (emp) => emp.departmentId === departmentFilter
    );
  }, [activeEmployees, departmentFilter]);

  function toggleEmployee(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function selectAllVisible() {
    const visibleIds = filteredEmployees.map((emp) => emp.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  function toggleWeekday(day: number) {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedIds.length === 0 || !shiftId || !officeId || weekdays.length === 0) {
      return;
    }

    await onSubmit({
      employeeIds: selectedIds,
      shiftId,
      officeId,
      startDate,
      endDate,
      weekdays,
      status,
    });
  }

  return (
    <Modal open onClose={onClose} className="employee-modal" ariaLabel="Bulk Generate Schedules">
      <div className="modal-header">
        <div>
          <p className="page-eyebrow">Workforce Scheduling</p>
          <h2>Bulk Generate Schedules</h2>
          <p>
            Assign shifts across a date range for multiple employees at once. Existing dates are safely skipped.
          </p>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>Start Date</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>End Date</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </label>
        </div>

        <div className="form-grid">
          <label className="form-field">
            <span>Shift</span>
            <select
              value={shiftId}
              onChange={(event) => setShiftId(event.target.value)}
              required
            >
              <option value="">Select shift</option>
              {shifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Office</span>
            <select
              value={officeId}
              onChange={(event) => setOfficeId(event.target.value)}
              required
            >
              <option value="">Select office</option>
              {offices.map((office) => (
                <option key={office.id} value={office.id}>
                  {office.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <span>Working Days</span>
            <div className="weekday-chip-group">
              {WEEKDAY_OPTIONS.map((day) => {
                const active = weekdays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    className={`weekday-chip ${active ? "weekday-chip-active" : ""}`}
                    onClick={() => toggleWeekday(day.value)}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="form-field">
            <span>Schedule Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ScheduleStatus)}
            >
              <option value="scheduled">Scheduled</option>
              <option value="off">Off Duty</option>
              <option value="holiday">Holiday</option>
            </select>
          </label>
        </div>

        <div className="form-field">
          <div className="bulk-employee-header">
            <span>Employees ({selectedIds.length} selected)</span>
            <div className="bulk-employee-actions">
              <select
                className="attendance-filter"
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="ghost-button"
                onClick={selectAllVisible}
              >
                Select All
              </button>

              <button
                type="button"
                className="ghost-button"
                onClick={clearSelection}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="bulk-employee-list">
            {filteredEmployees.length === 0 ? (
              <p className="muted-text" style={{ padding: "12px" }}>
                No active employees match the selected department.
              </p>
            ) : (
              filteredEmployees.map((emp) => {
                const checked = selectedIds.includes(emp.id);
                const fullName = [emp.firstName, emp.lastName]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <label key={emp.id} className="bulk-employee-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEmployee(emp.id)}
                    />
                    <span>
                      <strong>{fullName}</strong> ({emp.employeeNumber})
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button button-with-icon"
            disabled={
              isSubmitting ||
              selectedIds.length === 0 ||
              !shiftId ||
              !officeId ||
              weekdays.length === 0
            }
          >
            <CalendarRange size={16} />
            {isSubmitting ? "Generating..." : "Generate Schedules"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
