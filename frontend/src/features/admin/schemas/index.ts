import { z } from 'zod';

const coordinate = (limit: number) => z.string().trim().refine((v) => v === '' || (!Number.isNaN(Number(v)) && Math.abs(Number(v)) <= limit), `Use a number between -${limit} and ${limit}.`);
export const areaSchema = z.object({
  name: z.string().trim().min(2, 'Use at least 2 characters.').max(80, 'Use at most 80 characters.'),
  type: z.enum(['COUNTRY', 'DIVISION', 'CITY', 'RESIDENTIAL_AREA', 'NEIGHBORHOOD']),
  parentId: z.string(),
  description: z.string().trim().max(500, 'Use at most 500 characters.'),
  joinPolicy: z.enum(['OPEN', 'APPROVAL_REQUIRED']),
  rules: z.string(),
  latitude: coordinate(90),
  longitude: coordinate(180),
}).refine((v) => v.type === 'COUNTRY' || v.parentId, { path: ['parentId'], message: 'Choose a parent area.' })
  .refine((v) => (v.latitude === '') === (v.longitude === ''), { path: ['longitude'], message: 'Enter both numbers, or neither.' });
export type AreaForm = z.infer<typeof areaSchema>;
