import { useError } from "@/contexts/ErrorContext";
import { useCallback, useMemo } from "react";
import { ApiError } from "@/types/entities/error.entity";

export const useApiErrorHandler = () => {
  const { setServerError } = useError();

  const toApiError = useCallback((error: unknown): ApiError => {
    if (typeof error === "object" && error !== null) {
      if ("status" in error || "body" in error || "message" in error) {
        return error as ApiError;
      }
    }
    return { message: String(error) };
  }, []);

  const handleApiError = useCallback(
    (error: ApiError) => {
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
      console.error("API Error:", error);
    },
    [setServerError]
  );

  return useMemo(
    () => ({ handleApiError, toApiError }),
    [handleApiError, toApiError]
  );
};
