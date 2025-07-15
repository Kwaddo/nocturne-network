import { useMemo } from "react";
import { StarsContext, Star } from "@/contexts/StarsContext";

const generateStars = (topValue = 600): Star[] =>
  Array.from({ length: 50 }).map(() => ({
    top: Math.random() * topValue,
    left: Math.random() * 100,
    size: 0.5 + Math.random() * 0.7,
    delay: Math.random() * 3,
  }));

const getOrCreateStars = (key: string, topValue: number): Star[] => {
  const stored = localStorage.getItem(key);
  if (stored) return JSON.parse(stored);
  const stars = generateStars(topValue);
  localStorage.setItem(key, JSON.stringify(stars));
  return stars;
}

export const StarsProvider = ({ children }: { children: React.ReactNode }) => {
  const stars100 = useMemo(() => getOrCreateStars("stars100", 100), []);
  const stars600 = useMemo(() => getOrCreateStars("stars600", 600), []);
  const stars1100 = useMemo(() => getOrCreateStars("stars1100", 1100), []);

  return (
    <StarsContext.Provider value={{ stars100, stars600, stars1100 }}>
      {children}
    </StarsContext.Provider>
  );
};
