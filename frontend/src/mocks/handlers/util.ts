import { validateImage } from '@/shared/lib/images';
import { newId, type ImageRow } from '../db';
import { invalid, type Context } from '../server';

/** Mirrors server-side validation: never trusts that the form already checked the input. */
export function text(body: Context['body'], field: string, { min = 1, max = 2000, label = 'This field' } = {}): string {
  const value = typeof body[field] === 'string' ? (body[field] as string).trim() : '';
  if (value.length < min) throw invalid(field, min === 1 ? `${label} is required.` : `${label} needs at least ${min} characters.`);
  if (value.length > max) throw invalid(field, `${label} can be at most ${max} characters.`);
  return value;
}
export function oneOf<T extends string>(body: Context['body'], field: string, allowed: readonly T[]): T {
  const value = body[field] as T;
  if (!allowed.includes(value)) throw invalid(field, 'Choose one of the listed options.');
  return value;
}
export const stringList = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

export async function storeImages(files: File[]): Promise<ImageRow[]> {
  for (const file of files) {
    const problem = validateImage(file);
    if (problem) throw invalid('images', problem);
  }
  return Promise.all(files.map(async (file) => ({ id: newId(), url: await readDataUrl(file) })));
}
const readDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(invalid('images', `${file.name} could not be read.`));
  reader.readAsDataURL(file);
});
