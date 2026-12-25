import type { CurrentUser } from '@/shared/types/domain';

export interface LoginRequest { email: string; password: string; /** Refuses accounts that are not administrators. */ asAdmin?: boolean }
export interface AdminAccessRequest { fullName: string; email: string; position: string; reason: string; password: string }
export interface LoginResponse { accessToken: string; user: CurrentUser }
export interface RegisterRequest { fullName: string; studentId: string; academicYear: string; departmentId: string; email: string; password: string; studentConfirmed: boolean }
