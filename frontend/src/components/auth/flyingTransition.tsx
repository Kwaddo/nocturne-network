import { motion, useAnimation } from "framer-motion";
import { useEffect } from "react";

const FlyingTransition = () => {
  const controls = useAnimation();

  useEffect(() => {
    // 1. Fade out the text, then 2. fly the overlay up
    async function sequence() {
      await controls.start("fadeText");
      await controls.start("flyUp");
    }
    sequence();
  }, [controls]);

  return (
    <motion.div
      className="fixed inset-0 z-[999] bg-gradient-to-t from-[#0D0D0D] via-[#1A1A40] to-[#E0F7FA] flex items-center justify-center pointer-events-none"
      variants={{
        initial: { y: 0 },
        fadeText: { y: 0 },
        flyUp: { y: "-100vh" },
      }}
      initial="initial"
      animate={controls}
      transition={{ duration: 2.5, ease: "easeInOut" }}
    >
      <motion.div
        variants={{
          initial: { opacity: 1 },
          fadeText: { opacity: 0, transition: { duration: 1.2 } },
          flyUp: { opacity: 0 },
        }}
        className="text-white text-2xl font-bold"
      >
        🌌 Ascending...
      </motion.div>
    </motion.div>
  );
};

export default FlyingTransition;