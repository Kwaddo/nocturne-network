import { createContext, useContext } from "react";

export interface ErrorContextType {
  setServerError: (error: boolean) => void;
  isServerError: boolean;
  clearServerError: () => void;
}

export const ErrorContext = createContext<ErrorContextType | undefined>(
  undefined
);

export const useError = () => {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error("useError must be used within an ErrorProvider");
  }
  return context;
};
