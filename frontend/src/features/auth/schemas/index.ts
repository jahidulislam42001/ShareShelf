import { z } from 'zod';
import { academicYears, isUniversityEmail, university, universityEmailMessage } from '@/shared/config/university';

export const emailSchema = z.string().trim().min(1, 'Enter your email.').pipe(z.email('Enter a valid email address.'));
export const passwordSchema = z.string().min(8, 'Use at least 8 characters.').regex(/[a-z]/i, 'Add at least one letter.').regex(/\d/, 'Add at least one number.');
const matching = <T extends { password: string; confirmPassword: string }>(v: T) => v.password === v.confirmPassword;
const mismatch = { path: ['confirmPassword'], message: 'The passwords don’t match.' };

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password.'), remember: z.boolean() });
export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Use at most 80 characters.'),
  studentId: z.string().trim().min(1, 'Enter your student ID.').regex(university.studentIdPattern, 'Enter the 9 or 10 digits on your card, starting with 0.'),
  academicYear: z.string().refine((v) => (academicYears as readonly string[]).includes(v), 'Choose your year.'),
  departmentId: z.string().min(1, 'Choose your department.'),
  email: emailSchema.refine(isUniversityEmail, universityEmailMessage),
  password: passwordSchema,
  confirmPassword: z.string(),
  studentConfirmed: z.boolean().refine(Boolean, `ShareShelf is for current ${university.shortName} students aged 18 or over.`),
}).refine(matching, mismatch);
export const adminRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Use at most 80 characters.'),
  email: emailSchema,
  position: z.string().trim().min(2, 'Enter your position.').max(80, 'Use at most 80 characters.'),
  reason: z.string().trim().min(10, 'Tell us in at least 10 characters.').max(500, 'Use at most 500 characters.'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine(matching, mismatch);
export const forgotSchema = z.object({ email: emailSchema });
export const resetSchema = z.object({ password: passwordSchema, confirmPassword: z.string() }).refine(matching, mismatch);

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type AdminRequestForm = z.infer<typeof adminRequestSchema>;
export type ForgotForm = z.infer<typeof forgotSchema>;
export type ResetForm = z.infer<typeof resetSchema>;
