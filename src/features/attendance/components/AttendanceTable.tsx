import { Eye } from "lucide-react";

import type { Attendance } from "../types/attendance.types";

import StatusBadge from "../../../components/common/StatusBadge";
import { formatDate } from "../../../utils/formatters";

interface AttendanceTableProps {
  items: Attendance[];

  onView: (attendance: Attendance) => void;
}

export default function AttendanceTable({ items, onView }: AttendanceTableProps) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🕒</div>

        <h3>No attendance records</h3>

        <p>No records match the current filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Shift</th>
            <th>Clock In</th>
            <th>Clock Out</th>
            <th>Status</th>
            <th className="table-action-column">Details</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => {
            const employee = item.schedule?.employee;

            const fullName = employee
              ? [employee.firstName, employee.lastName].filter(Boolean).join(" ") ||
                "Employee"
              : "Employee";

            const employeeNumber = employee?.employeeNumber ?? "-";

            return (
              <tr key={item.id}>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar">
                      {fullName.charAt(0).toUpperCase()}
                    </div>

                    <div className="employee-copy">
                      <strong>{fullName}</strong>

                      <span>{employeeNumber}</span>
                    </div>
                  </div>
                </td>

                <td>{formatDate(item.schedule?.workDate ?? "")}</td>

                <td>
                  <div className="attendance-shift-cell">
                    <strong>{item.schedule?.shift?.name ?? "-"}</strong>

                    {item.schedule?.shift ? (
                      <span>
                        {formatShiftTime(item.schedule.shift.startTime)}
                        {" - "}
                        {formatShiftTime(item.schedule.shift.endTime)}
                      </span>
                    ) : null}
                  </div>
                </td>

                <td>{formatClock(item.checkInAt)}</td>

                <td>{formatClock(item.checkOutAt)}</td>

                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <StatusBadge status={item.status} />
                    {renderGeofenceBadge(item)}
                  </div>
                </td>

                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="table-action-button"
                      onClick={() => onView(item)}
                      title="View attendance"
                    >
                      <Eye size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function renderGeofenceBadge(item: Attendance) {
  if (item.checkInDistanceMeters == null) {
    return null;
  }

  const distance = Number(item.checkInDistanceMeters);
  if (Number.isNaN(distance)) {
    return null;
  }

  const allowedRadius = item.schedule?.office?.allowedRadiusMeters;
  const isWithin = allowedRadius != null ? distance <= allowedRadius : null;

  return (
    <span
      className={`geofence-pill ${
        isWithin === null
          ? "geofence-neutral"
          : isWithin
            ? "geofence-valid"
            : "geofence-warning"
      }`}
      title={
        allowedRadius != null
          ? `Distance: ${distance.toFixed(1)}m (Allowed: ${allowedRadius}m)`
          : `Distance: ${distance.toFixed(1)}m`
      }
    >
      {isWithin === null
        ? `📍 ${Math.round(distance)}m`
        : isWithin
          ? `● Within (${Math.round(distance)}m)`
          : `▲ Outside (${Math.round(distance)}m)`}
    </span>
  );
}

function formatClock(value: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatShiftTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const hours = date.getUTCHours().toString().padStart(2, "0");

  const minutes = date.getUTCMinutes().toString().padStart(2, "0");

  return `${hours}:${minutes}`;
}
