import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toApiError } from '@/shared/api/apiClient';

/** Puts the server's per-field messages next to the matching inputs. */
export function applyFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fields: Path<T>[]): void {
  toApiError(error).fieldErrors.forEach(({ field, message }) => {
    if ((fields as string[]).includes(field)) setError(field as Path<T>, { message });
  });
}
