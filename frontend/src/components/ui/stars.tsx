import { useState } from "react";

const NUM_STARS = 50;

const Stars = ({ topValue = 280 }: { topValue?: number }) => {
  // smaller sizes and subtler glow
  const [stars] = useState(() =>
    Array.from({ length: NUM_STARS }).map(() => ({
      top: Math.random() * topValue,
      left: Math.random() * 100,
      size: 0.5 + Math.random() * 0.7,
      delay: Math.random() * 3,
    }))
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 w-full"
      style={{ overflow: "visible" }}
    >
      {stars.map((star, i) => (
        <span
          key={i}
          className="block bg-white rounded-full animate-twinkle"
          style={{
            position: "absolute",
            top: star.top,
            left: `${star.left}%`,
            width: star.size,
            height: star.size,
            opacity: 0.4,
            boxShadow:
              "0 0 3px 1px rgba(255,255,255,0.15), 0 0 5px 2px rgba(255,255,255,0.1)",
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default Stars;