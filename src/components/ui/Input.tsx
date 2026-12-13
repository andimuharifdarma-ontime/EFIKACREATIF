import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const BASE_FIELD =
  "w-full rounded-xl border border-efika-border bg-white px-3.5 py-2.5 text-sm text-efika-ink placeholder:text-efika-muted transition-colors focus:border-efika-coral focus:outline-none focus:ring-2 focus:ring-efika-coral/15 disabled:bg-efika-canvas disabled:opacity-60";

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function FieldGroup({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-efika-ink"
      >
        {label}
        {required && <span className="ml-1 text-efika-coral">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-status-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-efika-muted">{hint}</p>
      )}
    </div>
  );
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(BASE_FIELD, "min-h-11", className)} {...props} />
));
Input.displayName = "Input";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(BASE_FIELD, "min-h-[104px] resize-y", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(BASE_FIELD, "min-h-11", className)} {...props}>
    {children}
  </select>
));
Select.displayName = "Select";
