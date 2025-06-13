import Button from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const AuthFooter = ({isLogin, setIsLogin}: {isLogin: boolean, setIsLogin: React.Dispatch<React.SetStateAction<boolean>>}) => {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col items-center gap-4">
            <div className="flex items-center text-base text-gray-300">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
                <Button
                    type="button"
                    onClick={e => {
                        setIsLogin(!isLogin);
                        (e.target as HTMLButtonElement).blur();
                    }}
                    className="text-neonBlue border-none px-1.5 outline-none font-semibold focus:underline focus:font-bold transition-colors hover:underline cursor-pointer hover:font-bold"
                >
                    {isLogin ? "Sign up" : "Log in"}
                </Button>
            </div>
            {isLogin && (
                <>
                    <div className="flex items-center w-full my-2">
                        <span className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-400/40 to-transparent" />
                        <span className="mx-3 text-gray-400 font-medium text-xs tracking-widest select-none">OR</span>
                        <span className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-400/40 to-transparent" />
                    </div>
                    <Button
                        onClick={() => navigate('/')}
                        className="text-sm text-gray-400 mt-1 hover:text-white transition-colors border px-4 py-2 rounded hover:border-gray-300 focus:border-gray-300 focus:text-white bg-whitesmoke cursor-pointer"
                    >
                        Continue as Guest
                    </Button>
                </>
            )}
        </div>
    );
}

export default AuthFooter;