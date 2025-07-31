import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface ErrorContextType {
  setServerError: (error: boolean) => void;
  isServerError: boolean;
  clearServerError: () => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export const useError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
};

interface ErrorProviderProps {
  children: ReactNode;
}

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ children }) => {
  const [isServerError, setIsServerError] = useState(false);
  const navigate = useNavigate();

  const setServerError = useCallback((error: boolean) => {
    setIsServerError(error);
    if (error) {
      // Navigate to 500 error page
      navigate('/500', { replace: true });
    }
  }, [navigate]);

  const clearServerError = useCallback(() => {
    setIsServerError(false);
  }, []);

  return (
    <ErrorContext.Provider value={{
      setServerError,
      isServerError,
      clearServerError,
    }}>
      {children}
    </ErrorContext.Provider>
  );
}; 