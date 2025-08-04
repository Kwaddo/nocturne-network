import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

type BaseProps = {
  label?: string;
  containerClassName?: string;
  labelClassName?: string;
  multiline?: boolean;
  minLength?: number;
  maxLength?: number;
};

export type InputProps = (InputHTMLAttributes<HTMLInputElement> | TextareaHTMLAttributes<HTMLTextAreaElement>) & BaseProps;

const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  ({ label, className, containerClassName, labelClassName, id, multiline, minLength, maxLength, ...props }, ref) => {
    const commonClasses = twMerge(
      "peer w-full bg-transparent text-[var(--text)] p-7 pb-3 pl-[1.2rem] border rounded-2xl focus:outline-none transition-all",
      className
    );

    return (
      <div className={twMerge("mb-6 relative w-full", containerClassName)}>
        {multiline ? (
          <textarea
            id={id}
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={commonClasses}
            placeholder=" "
            rows={5}
            {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            ref={ref as React.Ref<HTMLInputElement>}
            className={commonClasses}
            minLength={minLength}
            maxLength={maxLength}
            placeholder=" "
            {...(props as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {label && (
          <label
            htmlFor={id}
            className={twMerge(
              `input-container absolute left-2 transition-all px-[0.7rem] text-sm top-2
               peer-placeholder-shown:top-5 peer-placeholder-shown:text-base
               peer-focus:top-2 peer-focus:text-sm
               peer-placeholder-shown:text-[var(--text)] peer-focus:text-[var(--neon-color)]
               cursor-text bg-transparent rounded-md`,
              labelClassName
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
