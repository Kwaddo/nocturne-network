import { useState, useEffect } from "react";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { getWavePath } from "@/lib/utils";
import { waves, flipVariants } from "@/lib/constants";
import AuthHeader from "@/components/auth/authHeader";
import AuthFooter from "@/components/auth/authFooter";
import { motion, AnimatePresence } from "framer-motion";
import Stars from "@/components/ui/stars";
import { useNavigate } from "react-router-dom";

const AuthPage = ({ triggerAnimation, startNavigation }: { triggerAnimation: () => void, startNavigation: boolean }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [nSwing, setNSwing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setNSwing(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      if (fadeOut) {
        navigate("/");
      }
    }, 5000);
  }, [fadeOut, startNavigation, navigate]);

  const handleLoginSuccess = () => {
    setFadeOut(true); // Step 1: fade out content
    setTimeout(() => {
      triggerAnimation(); // Step 2: trigger animation after fade
    }, 1000); // Match the fadeOut animation duration
  };

  const handleToggle = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
      setIsLogin((prev) => !prev);
      setIsAnimating(false);
    });
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535] text-center">
      <Stars />

      {/* Main Content */}
      <motion.div
        className="flex-1 flex items-center justify-center p-4 z-10 relative"
        animate={{ opacity: fadeOut ? 0 : 1 }}
        transition={{ duration: 1 }}
      >
        <div
          className="relative w-full max-w-md h-max"
          style={{ perspective: "1500px" }}
        >
          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.div
                key="login"
                id="login"
                className="rounded-2xl bg-white/5 backdrop-blur-md p-10 overflow-hidden"
                style={{
                  transformStyle: "preserve-3d",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
                  backfaceVisibility: "hidden",
                }}
                variants={flipVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <AuthHeader isLogin={true} nSwing={nSwing} />
                <LoginForm handleLoginSuccess={handleLoginSuccess} />
                <AuthFooter isLogin={true} setIsLogin={handleToggle} />
              </motion.div>
            ) : (
              <motion.div
                key="register"
                id="register"
                className="rounded-2xl bg-white/5 backdrop-blur-md p-10 overflow-hidden"
                style={{
                  transformStyle: "preserve-3d",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
                  backfaceVisibility: "hidden",
                }}
                variants={flipVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <AuthHeader isLogin={false} nSwing={nSwing} />
                <RegisterForm />
                <AuthFooter isLogin={false} setIsLogin={handleToggle} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Fog */}
      <div className="absolute bottom-0 w-full h-28 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-t from-[#001a2e] via-[#003048] to-transparent opacity-80 blur-sm" />
      </div>

      {/* Waves */}
      {waves.map(
        (
          { opacity, offset, width, colors, smallWave, speed, amplitude },
          index
        ) => (
          <div
            key={index}
            className="absolute bottom-0 left-0 w-full overflow-hidden leading-none pointer-events-none"
            style={{ bottom: `${offset}px`, opacity }}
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
                  id={`waveGradient${index}`}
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
                fill={`url(#waveGradient${index})`}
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
                animation: wave-slower-${index} ${
              speed * 1.6
            }s linear infinite alternate;
              }
            `}</style>
          </div>
        )
      )}
    </div>
  );
};

export default AuthPage;