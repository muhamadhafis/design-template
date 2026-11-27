import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ size = "md", color = "default", invalid = false, required = true, className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      required={required}
      className={`ui-textarea ${className}`.trim()}
      data-size={size}
      data-color={color === "default" ? undefined : color}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";
