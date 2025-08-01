import { useError } from "@/contexts/ErrorContext";
import { ErrorHttpStatusCode } from "@ts-rest/core";
import { useCallback } from "react";

export const useApiErrorHandler = () => {
  const { setServerError } = useError();

  const handleApiError = useCallback(
    (error: {
      status?: ErrorHttpStatusCode;
      body?: unknown;
      headers: Headers;
    }) => {
      // Check if it's a 500 error from the backend
      if (
        error?.status === 500 ||
        (typeof error.body === "object" &&
          error.body !== null &&
          "code" in error.body &&
          (error.body as { code?: number }).code === 500)
      ) {
        setServerError(true);
        return;
      }

      // For other errors, you can handle them differently
      console.error("API Error:", error);
    },
    [setServerError]
  );

  return { handleApiError };
};
