import { useEffect, useState } from "react";
import { Camera, Clock, MapPin, UserRound, X } from "lucide-react";

import { fetchAttendancePhotoBlob } from "../api/attendances.api";
import type { Attendance } from "../types/attendance.types";

import { useAuth } from "../../auth/context/useAuth";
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
  const { user, hasPermission } = useAuth();
  const [checkInPhotoUrl, setCheckInPhotoUrl] = useState<string | null>(null);
  const [checkOutPhotoUrl, setCheckOutPhotoUrl] = useState<string | null>(null);

  const employee = attendance.schedule?.employee;

  const isGlobalAdmin = user?.roles?.includes("admin") ?? false;
  const isCompanyMatch =
    isGlobalAdmin ||
    !user?.companyId ||
    (employee?.companyId != null &&
      String(employee.companyId) === String(user.companyId));
  const canViewPhotos = hasPermission("attendance.view") && isCompanyMatch;

  useEffect(() => {
    if (!canViewPhotos) {
      return;
    }

    let active = true;
    const createdUrls: string[] = [];

    async function loadPhotos() {
      if (attendance.checkInPhotoPath) {
        try {
          const blob = await fetchAttendancePhotoBlob(attendance.id, "check-in");
          if (active) {
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            setCheckInPhotoUrl(url);
          }
        } catch {
          if (active) setCheckInPhotoUrl(null);
        }
      }

      if (attendance.checkOutPhotoPath) {
        try {
          const blob = await fetchAttendancePhotoBlob(attendance.id, "check-out");
          if (active) {
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            setCheckOutPhotoUrl(url);
          }
        } catch {
          if (active) setCheckOutPhotoUrl(null);
        }
      }
    }

    void loadPhotos();

    return () => {
      active = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [
    attendance.id,
    attendance.checkInPhotoPath,
    attendance.checkOutPhotoPath,
    canViewPhotos,
  ]);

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

            <InfoItem
              label="Device ID"
              value={attendance.deviceId ?? "-"}
            />
          </div>
        </div>

        {canViewPhotos &&
          (attendance.checkInPhotoPath || attendance.checkOutPhotoPath) && (
            <div className="attendance-detail-section">
              <h3 style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Camera size={16} />
                Selfie Verification
              </h3>

              <div className="attendance-info-grid">
                <div className="attendance-info-item">
                  <span>Check-in Selfie</span>
                  {checkInPhotoUrl ? (
                    <img
                      src={checkInPhotoUrl}
                      alt="Check-in selfie"
                      style={{
                        marginTop: "8px",
                        width: "100%",
                        maxHeight: "220px",
                        objectFit: "cover",
                        borderRadius: "10px",
                        border: "1px solid #e3e9e6",
                      }}
                    />
                  ) : (
                    <strong>
                      {attendance.checkInPhotoPath ? "Loading photo..." : "-"}
                    </strong>
                  )}
                </div>

                <div className="attendance-info-item">
                  <span>Check-out Selfie</span>
                  {checkOutPhotoUrl ? (
                    <img
                      src={checkOutPhotoUrl}
                      alt="Check-out selfie"
                      style={{
                        marginTop: "8px",
                        width: "100%",
                        maxHeight: "220px",
                        objectFit: "cover",
                        borderRadius: "10px",
                        border: "1px solid #e3e9e6",
                      }}
                    />
                  ) : (
                    <strong>
                      {attendance.checkOutPhotoPath ? "Loading photo..." : "-"}
                    </strong>
                  )}
                </div>
              </div>
            </div>
          )}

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
