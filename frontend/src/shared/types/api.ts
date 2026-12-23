/** Every successful response wraps its payload in `data`. */
export interface ApiResponse<T> {
  data: T;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface FieldError {
  field: string;
  message: string;
}

/** Body of every non-2xx response. `code` is stable and safe to branch on. */
export interface ApiErrorBody {
  status: number;
  code: string;
  message: string;
  fieldErrors?: FieldError[];
}

export type UUID = string;
/** ISO-8601 instant, UTC. */
export type Instant = string;
/** Calendar date without a time zone: YYYY-MM-DD. */
export type LocalDate = string;
