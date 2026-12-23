import { z } from 'zod';

export const handoverSchema = z.object({
  placeType: z.enum(['COMMUNITY_GATE', 'LIBRARY', 'CAFE', 'CAMPUS', 'TRANSIT_STATION', 'MARKET', 'PARK'], 'Choose the kind of place.'),
  placeLabel: z.string().trim().min(1, 'Name the meeting point.').max(120, 'Use at most 120 characters.'),
  scheduledAt: z.string().min(1, 'Choose a date and time.').refine((v) => !v || new Date(v).getTime() > Date.now(), 'Choose a time in the future.'),
  note: z.string().trim().max(300, 'Use at most 300 characters.'),
});
export type HandoverForm = z.infer<typeof handoverSchema>;
