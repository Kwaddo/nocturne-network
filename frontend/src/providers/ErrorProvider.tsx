import { FC, useState, useCallback, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorContext } from "@/contexts/ErrorContext";

interface ErrorProviderProps {
  children: ReactNode;
}

export const ErrorProvider: FC<ErrorProviderProps> = ({ children }) => {
  const [isServerError, setIsServerError] = useState(false);
  const navigate = useNavigate();

  const setServerError = useCallback(
    (error: boolean) => {
      setIsServerError(error);
      if (error) {
        // Navigate to 500 error page
        navigate("/500", { replace: true });
      }
    },
    [navigate]
  );

  const clearServerError = useCallback(() => {
    setIsServerError(false);
  }, []);

  return (
    <ErrorContext.Provider
      value={{
        setServerError,
        isServerError,
        clearServerError,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
};
