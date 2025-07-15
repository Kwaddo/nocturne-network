import { ButtonHTMLAttributes, FC } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

const Button: FC<ButtonProps> = ({ className, children, ...props }) => (
  <button
    className={cn(
      "px-4 py-2 rounded hover:font-bold focus:font-bold hover:border-gray-100 focus:border-gray-100 border border-gray-600 text-white transition-all focus:outline-none cursor-pointer",
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export default Button;
