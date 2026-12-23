import { z } from 'zod';

export const emailSchema = z.string().trim().min(1, 'Enter your email.').pipe(z.email('Enter a valid email address.'));
export const passwordSchema = z.string().min(8, 'Use at least 8 characters.').regex(/[a-z]/i, 'Add at least one letter.').regex(/\d/, 'Add at least one number.');
const matching = <T extends { password: string; confirmPassword: string }>(v: T) => v.password === v.confirmPassword;
const mismatch = { path: ['confirmPassword'], message: 'The passwords don’t match.' };

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password.'), remember: z.boolean() });
export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Use at most 80 characters.'),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  primaryAreaId: z.string().min(1, 'Choose the area you live in.'),
  adultConfirmed: z.boolean().refine(Boolean, 'You must be at least 18 to use ShareShelf.'),
}).refine(matching, mismatch);
export const forgotSchema = z.object({ email: emailSchema });
export const resetSchema = z.object({ password: passwordSchema, confirmPassword: z.string() }).refine(matching, mismatch);

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type ForgotForm = z.infer<typeof forgotSchema>;
export type ResetForm = z.infer<typeof resetSchema>;
