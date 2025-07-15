import { createContext, useContext } from "react";

export type Star = {
  top: number;
  left: number;
  size: number;
  delay: number;
};

export type StarsContextValue = {
  stars100: Star[];
  stars600: Star[];
  stars1100: Star[];
};

export const StarsContext = createContext<StarsContextValue | undefined>(
  undefined
);

export const useStars = (): StarsContextValue => {
  const context = useContext(StarsContext);
  if (!context) {
    throw new Error("useStars must be used within a StarsProvider");
  }
  return context;
};
