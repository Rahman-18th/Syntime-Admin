import api from "../../../api/axios";

import type {
  BulkSchedulePayload,
  BulkScheduleResponse,
  ScheduleListResponse,
  SchedulePaginatedResult,
  SchedulePayload,
  ScheduleQueryParams,
  ScheduleResponse,
} from "../types/schedule.types";

export async function getSchedules() {
  const response = await api.get<ScheduleListResponse>("/schedules");
  return response.data.data;
}

export async function getSchedulesPaginated(
  params: ScheduleQueryParams
): Promise<SchedulePaginatedResult> {
  const response = await api.get<ScheduleListResponse>("/schedules", {
    params,
  });

  const data = response.data.data;
  const meta = response.data.meta;

  if (meta) {
    return { data, meta };
  }

  return {
    data,
    meta: {
      page: 1,
      limit: data.length,
      total: data.length,
      totalPages: data.length > 0 ? 1 : 0,
      hasNextPage: false,
      hasPreviousPage: false,
      summary: {
        totalRecords: data.length,
        scheduled: data.filter((item) => item.status === "scheduled").length,
        off: data.filter((item) => item.status === "off").length,
        holiday: data.filter((item) => item.status === "holiday").length,
      },
    },
  };
}

export async function createSchedule(payload: SchedulePayload) {
  const response = await api.post<ScheduleResponse>("/schedules", payload);
  return response.data.data;
}

export async function createBulkSchedules(payload: BulkSchedulePayload) {
  const response = await api.post<BulkScheduleResponse>(
    "/schedules/bulk",
    payload
  );
  return response.data.data;
}

export async function updateSchedule(
  id: string,
  payload: Partial<SchedulePayload>
) {
  const response = await api.put<ScheduleResponse>(`/schedules/${id}`, payload);
  return response.data.data;
}
