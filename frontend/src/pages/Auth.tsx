import { useState, useEffect } from "react";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { getWavePath } from "@/lib/utils";
import { waves } from "@/lib/constants";
import AuthHeader from "@/components/auth/authHeader"
import AuthFooter from "@/components/auth/authFooter"

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [nSwing, setNSwing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setNSwing(true), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535] text-center">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 z-10 relative">
        <div className="w-full max-w-md p-10 h-max rounded-2xl z-10 shadow-lg bg-white/6 backdrop-blur-md overflow-hidden">
          
          {/* Header */}
          <AuthHeader isLogin={isLogin} nSwing={nSwing}/>

          {/* Body */}
          {isLogin ? <LoginForm /> : <RegisterForm />}
          
          {/* Footer */}
          <AuthFooter isLogin={isLogin} setIsLogin={setIsLogin}/>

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
