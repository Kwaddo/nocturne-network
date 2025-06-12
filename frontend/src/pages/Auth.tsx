import { useState, FC, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { getWavePath } from "@/lib/utils";
import { waves } from "@/lib/constants";
import Button from "@/components/ui/button";

const AuthPage: FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [nSwing, setNSwing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Trigger the fall and swing after mount
    const timer = setTimeout(() => setNSwing(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const handleReturnHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535] text-center">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 z-10 relative">
        <div className="w-full max-w-md p-10 h-max rounded-2xl z-10 shadow-lg bg-white/6 backdrop-blur-md relative overflow-hidden">
          <h2 className="text-5xl mb-7 font-semibold text-center tracking-wide text-neonBlue drop-shadow-[0_0_5px_#00eaff,0_0_20px_#00eaff]">
            {isLogin ? (
              <>
                logi
                <span
                  className={`inline-block hanging-n${nSwing ? " hanging-n-animate" : ""}`}
                  style={{
                    display: "inline-block",
                    transformOrigin: "top center",
                    color: "#00eaff",
                    textShadow: "0 0 8px #00eaff, 0 0 20px #00eaff",
                  }}
                >
                  n
                </span>
              </>
            ) : (
              <>
                sign{" "}
                <span
                  className="inline-block"
                  style={{
                    display: "inline-block",
                    transform: "rotate(12deg) scale(1.1)",
                    color: "#00eaff",
                    textShadow: "0 0 8px #00eaff, 0 0 20px #00eaff",
                  }}
                >
                  up
                </span>
              </>
            )}
          </h2>
          {isLogin ? <LoginForm /> : <RegisterForm />}
            <div className="flex flex-col items-center gap-4">
            <div className="flex items-center text-base text-gray-300">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <Button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-neonBlue px-1.5 outline-none font-semibold focus:underline focus:font-bold transition-colors hover:underline cursor-pointer hover:font-bold"
              >
              {isLogin ? "Sign up" : "Log in"}
              </Button>
            </div>
            <div className="flex items-center w-full my-2">
              <span className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-400/40 to-transparent" />
              <span className="mx-3 text-gray-400 font-medium text-xs tracking-widest select-none">OR</span>
              <span className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-400/40 to-transparent" />
            </div>
            <Button
              onClick={handleReturnHome}
              className="text-sm text-gray-400 mt-1 hover:text-white transition-colors border px-4 py-2 rounded hover:border-gray-300 focus:border-gray-300 focus:text-white bg-whitesmoke cursor-pointer"
            >
              Continue as Guest
            </Button>
            </div>
        </div>
      </div>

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
              animation: wave-slower-${index} ${speed * 1.6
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
