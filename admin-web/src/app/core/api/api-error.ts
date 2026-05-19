import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!(err instanceof HttpErrorResponse)) {
    return fallback;
  }

  const body = err.error as { message?: string; errors?: Record<string, string[] | string> } | null;

  if (body?.errors) {
    const messages = Object.values(body.errors)
      .flatMap(value => (Array.isArray(value) ? value : [value]))
      .filter(Boolean);
    if (messages.length) {
      return messages.join(' ');
    }
  }

  if (body?.message) {
    return body.message;
  }

  if (err.status === 400) {
    return 'Please check the form and try again.';
  }

  return fallback;
}
