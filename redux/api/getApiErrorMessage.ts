export type ApiErrorSource = {
  path?: string | number;
  message?: string;
};

export type ParsedApiError = {
  message: string;
  fieldErrors: Record<string, string>;
};

export function parseApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): ParsedApiError {
  const fieldErrors: Record<string, string> = {};

  if (!error || typeof error !== "object") {
    return { message: fallback, fieldErrors };
  }

  const rtkError = error as { status?: unknown; error?: unknown; data?: unknown };

  if (rtkError.status === "FETCH_ERROR") {
    return {
      message:
        "Could not reach the server. Make sure the backend is running and try again.",
      fieldErrors,
    };
  }

  if (typeof rtkError.data === "string" && rtkError.data.trim()) {
    return { message: rtkError.data, fieldErrors };
  }

  if (rtkError.data && typeof rtkError.data === "object") {
    const data = rtkError.data as {
      message?: unknown;
      errorSources?: unknown;
    };

    if (Array.isArray(data.errorSources)) {
      for (const source of data.errorSources as ApiErrorSource[]) {
        if (source?.path && source?.message) {
          const key = String(source.path);
          if (!fieldErrors[key]) {
            fieldErrors[key] = source.message;
          }
        }
      }
    }

    if (typeof data.message === "string" && data.message.trim()) {
      return { message: data.message, fieldErrors };
    }
  }

  if (typeof rtkError.error === "string" && rtkError.error.trim()) {
    return { message: rtkError.error, fieldErrors };
  }

  return { message: fallback, fieldErrors };
}
