import { ButtonHTMLAttributes, FC } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

const Button: FC<ButtonProps> = ({ className, children, ...props }) => (
  <button
    className={cn(
      "px-4 py-2 rounded text-white transition-colors focus:outline-none",
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export default Button;