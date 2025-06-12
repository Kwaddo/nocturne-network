import { useState, FC } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { getWavePath } from "@/lib/utils";
import { waves } from "@/lib/constants";

const AuthPage: FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const handleReturnHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535]">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 z-10 relative">
        <div className="w-full max-w-md bg-[#0c1924] p-10 rounded-2xl z-10 shadow-md">
          <h2 className="text-2xl font-semibold text-center text-gray-100 tracking-wide">
            {isLogin ? "Login" : "Sign Up"}
          </h2>
          {isLogin ? <LoginForm /> : <RegisterForm />}
          <div className="text-center mt-4">
            <p className="text-[#a0a0a0]">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-[#3ab7f1] hover:underline font-medium"
              >
                {isLogin ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>
          <div className="text-center mt-4">
            <button
              onClick={handleReturnHome}
              className="text-sm text-gray-500 hover:text-[#a0a0a0] transition-colors border border-gray-700 px-4 py-2 rounded hover:border-gray-600"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Horizon Fog Layer */}
      <div className="absolute bottom-0 w-full h-28 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-t from-[#001a2e] via-[#003d5c] to-transparent opacity-80 blur-sm" />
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
