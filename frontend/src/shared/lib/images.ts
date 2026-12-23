export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function validateImage(file: File): string | undefined {
  if (!IMAGE_TYPES.includes(file.type)) return `${file.name} isn’t a JPEG, PNG or WebP image.`;
  if (file.size > MAX_IMAGE_BYTES) return `${file.name} is larger than 5 MB.`;
  return undefined;
}
export function toImageForm(files: File[]): FormData {
  const form = new FormData();
  files.forEach((file) => form.append('images', file));
  return form;
}
