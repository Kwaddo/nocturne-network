import { forwardRef, InputHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  containerClassName?: string;
  labelClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, className, containerClassName, labelClassName, id, ...props },
    ref
  ) => (
    <div className={twMerge("mb-6 relative w-full", containerClassName)}>
      <input
        id={id}
        ref={ref}
        className={twMerge(
          `peer w-full bg-transparent text-white p-7 pb-3 pl-[1.2rem] border rounded-2xl focus:outline-none transition-colors`,
          className
        )}
        placeholder=" "
        {...props}
      />
      {label && (
        <label
          htmlFor={id}
          className={twMerge(
            `absolute left-2 transition-all px-[0.7rem] text-sm top-2
            peer-placeholder-shown:top-5 peer-placeholder-shown:text-base
            peer-focus:top-2 peer-focus:text-sm
            peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue cursor-text bg-transparent rounded-md`,
            labelClassName
          )}
        >
          {label}
        </label>
      )}
    </div>
  )
);

Input.displayName = "Input";
export default Input;
