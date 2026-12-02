import { Clock, MapPin, UserRound, X } from "lucide-react";

import type { Attendance } from "../types/attendance.types";

import StatusBadge from "../../../components/common/StatusBadge";
import Modal from "../../../components/common/Modal";
import { formatDate, formatDateTime, formatShiftTime } from "../../../utils/formatters";

interface AttendanceDetailModalProps {
  attendance: Attendance;
  onClose: () => void;
}

export default function AttendanceDetailModal({
  attendance,
  onClose,
}: AttendanceDetailModalProps) {
  const employee = attendance.schedule?.employee;

  const shift = attendance.schedule?.shift;

  const office = attendance.schedule?.office;

  const fullName = employee
    ? [employee.firstName, employee.lastName].filter(Boolean).join(" ") || "Employee"
    : "Employee";

  const employeeNumber = employee?.employeeNumber ?? "-";

  const checkInDist =
    attendance.checkInDistanceMeters != null
      ? Number(attendance.checkInDistanceMeters)
      : null;

  const checkOutDist =
    attendance.checkOutDistanceMeters != null
      ? Number(attendance.checkOutDistanceMeters)
      : null;

  const allowedRadius = office?.allowedRadiusMeters;

  const isCheckInWithin =
    checkInDist != null && allowedRadius != null && !Number.isNaN(checkInDist)
      ? checkInDist <= allowedRadius
      : null;

  const isCheckOutWithin =
    checkOutDist != null && allowedRadius != null && !Number.isNaN(checkOutDist)
      ? checkOutDist <= allowedRadius
      : null;

  return (
    <Modal
      open
      onClose={onClose}
      className="attendance-detail-modal"
      ariaLabel="Attendance Details"
    >
      <div className="modal-header">
          <div>
            <p className="page-eyebrow">Attendance Record</p>

            <h2>Attendance Details</h2>

            <p>Detailed clock and workplace information.</p>
          </div>

          <button type="button" className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="attendance-detail-grid">
          <DetailCard
            icon={<UserRound size={18} />}
            label="Employee"
            value={fullName}
            secondary={employeeNumber}
          />

          <DetailCard
            icon={<Clock size={18} />}
            label="Work Date"
            value={formatDate(attendance.schedule?.workDate ?? "")}
            secondary={shift?.name ?? "-"}
          />

          <DetailCard
            icon={<MapPin size={18} />}
            label="Office"
            value={office?.name ?? "-"}
            secondary={office?.address ?? "-"}
          />
        </div>

        <div className="attendance-detail-section">
          <h3>Clock Information</h3>

          <div className="attendance-info-grid">
            <InfoItem
              label="Check In"
              value={formatSafeDateTime(attendance.checkInAt)}
            />

            <InfoItem
              label="Check Out"
              value={formatSafeDateTime(attendance.checkOutAt)}
            />

            <div className="attendance-info-item">
              <span>Status</span>
              <div style={{ marginTop: "4px" }}>
                <StatusBadge status={attendance.status} />
              </div>
            </div>

            <InfoItem
              label="Shift"
              value={
                shift
                  ? `${formatShiftTime(shift.startTime)} - ${formatShiftTime(shift.endTime)}`
                  : "-"
              }
            />
          </div>
        </div>

        <div className="attendance-detail-section">
          <h3>Location Validation</h3>

          <div className="attendance-info-grid">
            <InfoItem
              label="Check-in Location"
              value={formatCoordinate(
                attendance.checkInLatitude,
                attendance.checkInLongitude
              )}
            />

            <InfoItem
              label="Check-out Location"
              value={formatCoordinate(
                attendance.checkOutLatitude,
                attendance.checkOutLongitude
              )}
            />

            <div className="attendance-info-item">
              <span>Check-in Distance</span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginTop: "4px",
                }}
              >
                <strong>{formatDistance(attendance.checkInDistanceMeters)}</strong>
                {isCheckInWithin !== null && (
                  <span
                    className={`geofence-pill ${
                      isCheckInWithin ? "geofence-valid" : "geofence-warning"
                    }`}
                  >
                    {isCheckInWithin ? "● Within Radius" : "▲ Outside Radius"}
                  </span>
                )}
              </div>
            </div>

            <div className="attendance-info-item">
              <span>Check-out Distance</span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginTop: "4px",
                }}
              >
                <strong>{formatDistance(attendance.checkOutDistanceMeters)}</strong>
                {isCheckOutWithin !== null && (
                  <span
                    className={`geofence-pill ${
                      isCheckOutWithin ? "geofence-valid" : "geofence-warning"
                    }`}
                  >
                    {isCheckOutWithin ? "● Within Radius" : "▲ Outside Radius"}
                  </span>
                )}
              </div>
            </div>

            <InfoItem
              label="Allowed Radius"
              value={allowedRadius != null ? `${allowedRadius} m` : "-"}
            />

            <InfoItem
              label="Schedule ID"
              value={
                attendance.scheduleId != null ? String(attendance.scheduleId) : "-"
              }
            />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="primary-button" onClick={onClose}>
            Close
          </button>
        </div>
    </Modal>
  );
}

function DetailCard({
  icon,
  label,
  value,
  secondary,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  secondary: string;
}) {
  return (
    <div className="attendance-detail-card">
      <div className="attendance-detail-icon">{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{secondary}</small>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="attendance-info-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatSafeDateTime(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return formatDateTime(date);
}

function formatCoordinate(latitude: string | null, longitude: string | null) {
  if (latitude == null || longitude == null) {
    return "-";
  }

  return `${latitude}, ${longitude}`;
}

function formatDistance(value: string | null) {
  if (value == null) {
    return "-";
  }

  const distance = Number(value);

  if (Number.isNaN(distance)) {
    return "-";
  }

  return `${distance.toFixed(2)} m`;
}
