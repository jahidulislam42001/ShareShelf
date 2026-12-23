import { z } from 'zod';
import { passwordSchema } from '@/features/auth/schemas';

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Use at most 80 characters.'),
  bio: z.string().trim().max(300, 'Use at most 300 characters.'),
  phone: z.string().trim().refine((v) => !v || /^\+?[\d\s-]{7,18}$/.test(v), 'Enter a valid phone number.'),
});
export type ProfileForm = z.infer<typeof profileSchema>;
export const passwordChangeSchema = z.object({ currentPassword: z.string().min(1, 'Enter your current password.'), newPassword: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'The passwords don’t match.' });
export type PasswordChangeForm = z.infer<typeof passwordChangeSchema>;
