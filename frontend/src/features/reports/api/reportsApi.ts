import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Report, ReportCategory, ReportTarget } from '@/shared/types/domain';

export interface ReportRequest { targetType: ReportTarget; targetId: string; category: ReportCategory; description: string }
export const reportsApi = {
  create: (body: ReportRequest) => http.post<Report>(endpoints.reports.create, body),
  mine: () => http.get<Report[]>(endpoints.reports.mine),
};
