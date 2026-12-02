export type ScheduleStatus =
  | "scheduled"
  | "off"
  | "holiday"
  | "leave"
  | "permission";

export interface ScheduleEmployee {
  id: string;
  companyId: string;
  officeId: string;
  employeeNumber: string;
  firstName: string;
  lastName: string | null;
  status: string;
}

export interface ScheduleShift {
  id: string;
  companyId: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface ScheduleOffice {
  id: string;
  companyId: string;
  name: string;
}

export interface ScheduleAttendance {
  id: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
}

export interface Schedule {
  id: string;
  employeeId: string;
  shiftId: string;
  officeId: string;
  workDate: string;
  status: ScheduleStatus;
  createdAt: string;
  updatedAt: string;

  employee: ScheduleEmployee;
  shift: ScheduleShift;
  office: ScheduleOffice;
  attendance: ScheduleAttendance | null;
}

export interface SchedulePayload {
  employeeId: string;
  shiftId: string;
  officeId: string;
  workDate: string;
  status?: ScheduleStatus;
}

export interface BulkSchedulePayload {
  employeeIds: string[];
  shiftId: string;
  officeId: string;
  startDate: string;
  endDate: string;
  weekdays: number[];
  status?: ScheduleStatus;
}

export interface ScheduleSummary {
  totalRecords: number;
  scheduled: number;
  off: number;
  holiday: number;
}

export interface SchedulePaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  summary: ScheduleSummary;
}

export interface ScheduleQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ScheduleStatus;
  startDate?: string;
  endDate?: string;
}

export interface SchedulePaginatedResult {
  data: Schedule[];
  meta: SchedulePaginationMeta;
}

export interface ScheduleListResponse {
  success: boolean;
  message: string;
  data: Schedule[];
  meta?: SchedulePaginationMeta;
}

export interface ScheduleResponse {
  success: boolean;
  message: string;
  data: Schedule;
}

export interface BulkScheduleResponse {
  success: boolean;
  message: string;
  data: {
    createdCount: number;
    skippedCount: number;
  };
}
