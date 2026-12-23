import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useToast } from '@/shared/components/Toast';

interface Options<TData, TVariables> {
  invalidate?: readonly QueryKey[];
  success?: string | ((data: TData, variables: TVariables) => string);
  /** Forms show their own error, so they turn the toast off. */
  toastError?: boolean;
  onSuccess?: (data: TData, variables: TVariables) => void;
}
/** A mutation that refreshes the affected data and tells the person what happened. */
export function useApiMutation<TVariables, TData>(mutationFn: (variables: TVariables) => Promise<TData>, { invalidate = [], success, toastError = true, onSuccess }: Options<TData, TVariables> = {}) {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn,
    onSuccess: async (data, variables) => {
      if (success) toast.success(typeof success === 'function' ? success(data, variables) : success);
      onSuccess?.(data, variables);
      await Promise.all(invalidate.map((queryKey) => client.invalidateQueries({ queryKey })));
    },
    onError: (error) => { if (toastError) toast.error(error); },
  });
}
