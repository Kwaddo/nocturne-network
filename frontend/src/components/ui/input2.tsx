import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

type BaseProps = {
  label?: string;
  containerClassName?: string;
  labelClassName?: string;
  multiline?: boolean;
};

export type InputProps = (InputHTMLAttributes<HTMLInputElement> | TextareaHTMLAttributes<HTMLTextAreaElement>) & BaseProps;

const SmallInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  ({ label, className, containerClassName, labelClassName, id, multiline, ...props }, ref) => {
    const commonClasses = twMerge(
      "peer w-full bg-transparent text-white px-3 py-2 text-sm border rounded-xl focus:outline-none transition-all",
      className
    );

    return (
      <div className={twMerge("mb-4 relative w-full", containerClassName)}>
        {multiline ? (
          <textarea
            id={id}
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={commonClasses}
            placeholder=" "
            rows={3}
            {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            ref={ref as React.Ref<HTMLInputElement>}
            className={commonClasses}
            placeholder=" "
            {...(props as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {label && (
          <label
            htmlFor={id}
            className={twMerge(
              `absolute left-2 px-1 text-xs top-1.5 transition-all
               peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm
               peer-focus:top-1.5 peer-focus:text-xs
               peer-placeholder-shown:text-[var(--text)] peer-focus:text-[var(--neon-color)]
               cursor-text bg-transparent rounded`,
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

SmallInput.displayName = "SmallInput";
export default SmallInput;
