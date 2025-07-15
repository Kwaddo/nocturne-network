import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { getWavePath } from "@/lib/utils";
import { waves, flipVariants } from "@/lib/constants";
import AuthHeader from "@/components/auth/authHeader";
import AuthFooter from "@/components/auth/authFooter";
import { motion, AnimatePresence } from "framer-motion";
import Stars from "@/components/ui/stars";
import { useNavigate } from "react-router-dom";
import { useStars } from "@/contexts/StarsContext";

const AuthPage = ({ triggerAnimation }: { triggerAnimation: () => void }) => {
  const { isAuthenticated } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [nSwing, setNSwing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [hideWaves, setHideWaves] = useState(false);
  const [startTransition, setStartTransition] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) {
    setTimeout(() => {
      navigate("/");
    }, 1500);
  }

  useEffect(() => {
    const timer = setTimeout(() => setNSwing(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (fadeOut) {
      setTimeout(() => {
        setHideWaves(true);
        setStartTransition(true);
        triggerAnimation();
      }, 500);
    }
  }, [fadeOut, triggerAnimation, navigate]);

  const handleLoginSuccess = () => {
    setFadeOut(true);
    setTimeout(() => {
      setHideWaves(true);
    }, 1500);
  };

  const handleToggle = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
      setIsLogin((prev) => !prev);
      setIsAnimating(false);
    }, 300);
  };
  const { stars600 } = useStars();

  return (
    <>
      {!isAuthenticated ? (
        <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535] text-center">
          <Stars stars={stars600} topValue={600} />
          <motion.div
            className="flex-1 flex items-center justify-center p-4 z-10 relative"
            animate={{ opacity: fadeOut ? 0 : 1 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="relative w-full max-w-md h-max"
              style={{ perspective: "1500px" }}
            >
              <AnimatePresence mode="wait">
                {isLogin ? (
                  <motion.div
                    key="login"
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
                    <RegisterForm
                      handleRegisterSuccess={() => setIsLogin(true)}
                    />
                    <AuthFooter isLogin={false} setIsLogin={handleToggle} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Fog */}
          <AnimatePresence>
            {!hideWaves && (
              <motion.div
                className="absolute bottom-0 w-full h-28 z-0 pointer-events-none"
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: 100,
                  transition: { duration: 0.6, ease: "easeInOut" },
                }}
              >
                <div className="w-full h-full bg-gradient-to-t from-[#001a2e] via-[#003048] to-transparent opacity-80 blur-sm" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Waves */}
          <AnimatePresence>
            {!hideWaves &&
              waves.map(
                (
                  {
                    opacity,
                    offset,
                    width,
                    colors,
                    smallWave,
                    speed,
                    amplitude,
                  },
                  index
                ) => (
                  <motion.div
                    key={index}
                    className="absolute left-0 w-full overflow-hidden leading-none pointer-events-none"
                    initial={{ opacity, bottom: offset }}
                    animate={{ opacity, bottom: offset }}
                    exit={{
                      opacity: 0,
                      bottom: offset - 300,
                      transition: {
                        duration: 0.3,
                        ease: "easeOut",
                        delay: startTransition ? 0 : 0.1,
                      },
                    }}
                  >
                    <svg
                      className={`relative block w-[${width}] h-44 ${
                        index % 2 === 0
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
                          <stop
                            offset="0%"
                            stopColor={colors[0]}
                            stopOpacity="0.6"
                          />
                          <stop
                            offset="100%"
                            stopColor={colors[1]}
                            stopOpacity="0.3"
                          />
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
                  </motion.div>
                )
              )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535]"></div>
      )}
    </>
  );
};

export default AuthPage;
