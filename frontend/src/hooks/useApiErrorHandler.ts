import { useError } from '@/contexts/ErrorContext';
import { useCallback } from 'react';

export const useApiErrorHandler = () => {
  const { setServerError } = useError();

  const handleApiError = useCallback((error: any) => {
    // Check if it's a 500 error from the backend
    if (error?.status === 500 || error?.body?.code === 500) {
      setServerError(true);
      return;
    }

    // For other errors, you can handle them differently
    console.error('API Error:', error);
  }, [setServerError]);

  return { handleApiError };
}; 