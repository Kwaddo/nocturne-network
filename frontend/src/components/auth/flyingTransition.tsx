import { motion } from "framer-motion";

const FlyingTransition = () => (
  <motion.div
    className="fixed inset-0 z-[999] bg-gradient-to-t from-[#0D0D0D] via-[#1A1A40] to-[#E0F7FA] flex items-center justify-center pointer-events-none"
    initial={{ y: 0 }}
    animate={{ y: "-100vh" }}
    transition={{ duration: 2.5, ease: "easeInOut" }}
  >
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="text-white text-2xl font-bold"
    >
      🌌 Ascending...
    </motion.div>
  </motion.div>
);

export default FlyingTransition;