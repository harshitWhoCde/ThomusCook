import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorResponse } from '../models/api-error.model';

export function extractApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Unable to connect to the StayScape server. Please ensure the Spring Boot backend is running on port 8080.';
    }
    const apiErr = err.error as Partial<ApiErrorResponse> | string | null;
    if (apiErr && typeof apiErr === 'object' && typeof apiErr.message === 'string' && apiErr.message.trim()) {
      return apiErr.message;
    }
    if (typeof apiErr === 'string' && apiErr.trim()) {
      return apiErr;
    }
  }
  return fallback;
}
