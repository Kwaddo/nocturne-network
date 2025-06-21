import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";

const FlyingTransition = ({
  triggerWaveExit,
  triggerFogExit,
}: {
  triggerWaveExit?: () => void;
  triggerFogExit?: () => void;
}) => {
  const [, setShowStars] = useState<number[]>([]);
  const [bgColor, setBgColor] = useState(
    "linear-gradient(to bottom, #00060a, #001523, #002535)"
  );
  const [showClouds, setShowClouds] = useState(false);
  const [starStretch, setStarStretch] = useState(1);

  useEffect(() => {
    let frame = 0;
    let raf: number;

    const animate = () => {
      frame++;

      if (frame === 0) setShowStars([window.innerHeight * 0.5]);
      if (frame === 4) setStarStretch(35);
      if (frame === 8) setShowStars((prev) => [...prev, window.innerHeight * 0.9]);
      if (frame === 14) setShowStars([600, 1100]);

      if (frame === 10) {
        triggerWaveExit?.();
        triggerFogExit?.();
      }

      if (frame === 25) setShowClouds(true);     // Show clouds later
      if (frame === 50) setStarStretch(1);
      if (frame === 60) setShowClouds(false);    // Hide clouds well after

      if (frame === 30) {
        setBgColor("#00060a");
      }

      if (frame < 100) raf = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(raf);
  }, [triggerWaveExit, triggerFogExit]);

  const { stars600, stars1100 } = useStars();
  return (
    <motion.div
      className="fixed inset-0 z-[9999] pointer-events-none flex flex-col"
      style={{
        background: bgColor,
        transition: "background 1.2s ease-in-out",
      }}
    >
      {/* Stars rising in layers */}

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 0.7, y: 0 }} transition={{ duration: 1, ease: "easeOut" }}>
        <Stars stars={stars600} topValue={600} stretch={starStretch} />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 0.7, y: 0 }} transition={{ duration: 1.2, delay: 0.1, ease: "easeOut" }}>
        <Stars stars={stars1100} topValue={1100} stretch={starStretch} />
      </motion.div>

      {/* Misty white clouds flythrough effect */}
      <AnimatePresence>
        {showClouds && (
          <>
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={`cloud-${i}`}
                initial={{ y: "-50vh", scale: 1, opacity: 0 }}
                animate={{
                  y: "100vh",
                  scale: [1, 1.5, 1.5, 1],            // Reduced scale for denser clouds
                  opacity: [0, 0.4, 0.4, 0]           // Increased opacity for more visibility
                }}
                transition={{
                  duration: 3,                         // Increased duration
                  ease: "linear",
                  delay: i * 0.8,                     // Reduced delay between clouds
                  opacity: {
                    times: [0, 0.2, 0.8, 1],
                    ease: "easeInOut"
                  },
                  scale: {
                    times: [0, 0.2, 0.8, 1],
                    ease: "easeInOut"
                  }
                }}
                className="absolute bg-gray-700 w-screen h-[100vh] z-30 pointer-events-none"
                style={{
                  top: 0,
                  filter: "blur(80px)",               // Reduced blur for sharper clouds
                  opacity: 0.7,                       // Base opacity
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FlyingTransition;
