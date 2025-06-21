import { useMemo } from "react";
import type { Star } from "@/contexts/StarsContext";

const NUM_STARS = 50;

type StarsProps = {
  stars?: Star[];
  topValue?: number;
  stretch?: number;
};

const Stars = ({ stars, topValue = 280, stretch = 1 }: StarsProps) => {
  // Only generate stars if not provided
  const generatedStars = useMemo(
    () =>
      Array.from({ length: NUM_STARS }).map(() => ({
        top: Math.random() * Math.min(topValue, window.innerHeight),
        left: Math.random() * 100,
        size: 0.5 + Math.random() * 0.7,
        delay: Math.random() * 3,
      })),
    [topValue]
  );

  const starsToRender = stars ?? generatedStars;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 w-full"
      style={{
        height: `${topValue}px`,
        minHeight: `${topValue}px`,
        overflow: "visible",
      }}
    >
      {starsToRender.map((star, i) => {
        // Calculate vertical adjustment to compensate for stretch
        const verticalAdjust = (star.size * (stretch - 1)) / 2;
        
        return (
          <span
            key={i}
            className="block bg-white rounded-full absolute"
            style={{
              top: `${star.top - verticalAdjust}px`,
              left: `${star.left}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: 0.4,
              boxShadow: "0 0 3px 1px rgba(255,255,255,0.15)",
              transform: `scaleY(${stretch})`,
              transformOrigin: "top",
              transition: `
                transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
                top 0.6s cubic-bezier(0.16, 1, 0.3, 1)
              `,
            }}
          />
        );
      })}
    </div>
  );
};

export default Stars;