import Button from "@/components/ui/button";

const AuthFooter = ({
  isLogin,
  setIsLogin,
}: {
  isLogin: boolean;
  setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center text-base text-gray-300">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <Button
          type="button"
          onClick={(e) => {
            setIsLogin(!isLogin);
            (e.target as HTMLButtonElement).blur();
          }}
          className="text-neonBlue border-none px-1.5 outline-none font-semibold focus:underline focus:font-bold transition-colors hover:underline cursor-pointer hover:font-bold"
        >
          {isLogin ? "Sign up" : "Log in"}
        </Button>
      </div>
    </div>
  );
};

export default AuthFooter;
