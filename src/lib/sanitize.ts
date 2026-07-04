/**
 * Sanitizes a crop name by keeping only letters (including Unicode characters for multi-language support),
 * spaces, and hyphens, and truncating to a maximum of 50 characters.
 */
export function sanitizeCropName(input: string): string {
  const sanitized = input.replace(/[^\p{L}\s-]/gu, '');
  return sanitized.trim().substring(0, 50);
}

/**
 * Sanitizes a location/district name by keeping only letters, spaces, commas, and hyphens,
 * and truncating to a maximum of 100 characters.
 */
export function sanitizeLocation(input: string): string {
  const sanitized = input.replace(/[^\p{L}\s,-]/gu, '');
  return sanitized.trim().substring(0, 100);
}

/**
 * Validates that the uploaded image file is a JPEG, PNG, or WebP, and does not exceed 5MB.
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.',
    };
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: 'File is too large. Maximum size allowed is 5MB.',
    };
  }

  return { valid: true };
}
