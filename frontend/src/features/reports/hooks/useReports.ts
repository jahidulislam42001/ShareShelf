import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { reportsApi, type ReportRequest } from '../api/reportsApi';

export const useMyReports = () => useQuery({ queryKey: queryKeys.reports, queryFn: reportsApi.mine });
export const useCreateReport = (onSuccess: () => void) => useApiMutation((body: ReportRequest) => reportsApi.create(body), { invalidate: [queryKeys.reports, queryKeys.moderation], success: 'Report sent to the moderators', toastError: false, onSuccess });
