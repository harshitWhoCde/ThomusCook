package com.stayscape.dto;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Standardized API error response structure returned by GlobalExceptionHandler.
 */
public record ApiErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
}
