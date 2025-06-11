import { useState, FC } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

const AuthPage: FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const handleReturnHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#F57F8E] flex flex-col relative overflow-hidden">
      <div className="flex-1 flex items-center justify-center p-4 z-10 relative">
        <div className="w-full max-w-md">
          {isLogin ? <LoginForm /> : <RegisterForm />}

          <div className="text-center mt-4">
            <p className="text-[#BFBFBF]">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-[#00527A] hover:underline font-medium"
              >
                {isLogin ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>

          <div className="text-center mt-4">
            <button
              onClick={handleReturnHome}
              className="text-sm text-gray-400 hover:text-[#BFBFBF] transition-colors border border-gray-600 px-4 py-2 rounded hover:border-gray-500"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-[300%] h-48 animate-wave"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 3600 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 Q300,30 600,60 T1200,60 T1800,60 T2400,60 T3000,60 T3600,60 L3600,120 L0,120 Z"
            className="fill-[#00527A]"
          />
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-[500%] h-44 animate-wave"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 3600 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 Q300,30 600,60 T1200,60 T1800,60 T2400,60 T3000,60 T3600,60 L3600,120 L0,120 Z"
            className="fill-[#004161]"
          />
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-[700%] h-36 animate-wave"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 3600 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 Q300,30 600,60 T1200,60 T1800,60 T2400,60 T3000,60 T3600,60 L3600,120 L0,120 Z"
            className="fill-[#00334d]"
          />
        </svg>
      </div>
    </div>
  );
};

export default AuthPage;
