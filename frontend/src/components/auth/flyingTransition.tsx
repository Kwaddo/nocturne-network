import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Stars from "@/components/ui/stars";
import { waves } from "@/lib/constants";
import { getWavePath } from "@/lib/utils";

const FlyingTransition = () => {
  const [showStars, setShowStars] = useState([{ topValue: 0 }]);
  const [bgColor, setBgColor] = useState("linear-gradient(to bottom, #00060a, #001523, #002535)");
  const [hideWaves, setHideWaves] = useState(false);

  // Animate stars and background
  useEffect(() => {
    let frame = 0;
    let raf: number;
    function animate() {
      frame++;
      // Animate stars filling the screen, then match Home page
      if (frame < 10) {
        setShowStars([{ topValue: window.innerHeight * 0.5 }]);
      } else if (frame < 16) {
        setShowStars([
          { topValue: window.innerHeight * 0.5 },
          { topValue: window.innerHeight * 0.9 },
        ]);
      } else {
        // Match Home page: two layers at 600 and 1100
        setShowStars([{ topValue: 600 }, { topValue: 1100 }]);
      }
      // Animate background to Home color
      if (frame > 18) setBgColor("#00060a");
      // Hide waves after animation
      if (frame > 12) setHideWaves(true);
      if (frame < 22) raf = requestAnimationFrame(animate);
    }
    animate();
    return () => cancelAnimationFrame(raf);
  }, []);

  // Animate waves: only y-axis, no opacity
  const waveVariants = {
    initial: (offset: number) => ({
      bottom: offset,
      y: 0,
    }),
    animate: (offset: number) => ({
      bottom: offset - 200,
      y: 200,
      transition: { duration: 0.6, ease: "easeIn" },
    }),
    exit: (offset: number) => ({
      bottom: offset - 200,
      y: 200,
      transition: { duration: 0.2, ease: "easeIn" },
    }),
  };

  return (
    <motion.div
      className="fixed inset-0 z-[9999] pointer-events-none flex flex-col"
      style={{
        background: bgColor,
        transition: "background 1.2s cubic-bezier(.4,0,.2,1)",
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
    >
      {/* Stars: smoothly fade in, then match Home page */}
      {showStars.map((star, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 0.7, y: 0 }}
          transition={{ duration: 0.9 + i * 0.12, delay: i * 0.09, ease: "easeOut" }}
        >
          <Stars topValue={star.topValue} />
        </motion.div>
      ))}

      {/* Animated Waves: only y-axis, no opacity */}
      <AnimatePresence>
        {!hideWaves && waves.map(
          (
            { opacity, offset, width, colors, smallWave, speed, amplitude },
            index
          ) => (
            <motion.div
              key={index}
              className="absolute left-0 w-full overflow-hidden leading-none pointer-events-none"
              style={{ opacity }}
              custom={offset}
              variants={waveVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <svg
                className={`relative block w-[${width}] h-44 ${index % 2 === 0
                  ? `animate-wave-${index}`
                  : `animate-wave-slower-${index}`
                  }`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 3600 120"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id={`waveGradientTrans${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={colors[0]} stopOpacity="0.6" />
                    <stop offset="100%" stopColor={colors[1]} stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                <path
                  d={getWavePath(index, smallWave, amplitude || 16)}
                  fill={`url(#waveGradientTrans${index})`}
                />
              </svg>
              <style>{`
                @keyframes wave-${index} {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-30%); }
                }
                @keyframes wave-slower-${index} {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-30%); }
                }
                .animate-wave-${index} {
                  animation: wave-${index} ${speed}s linear infinite alternate;
                }
                .animate-wave-slower-${index} {
                  animation: wave-slower-${index} ${speed * 1.6}s linear infinite alternate;
                }
              `}</style>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FlyingTransition;