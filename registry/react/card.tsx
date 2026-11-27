import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "accent";
  color?: "default" | "blue" | "green" | "yellow";
}

export function Card({ variant = "default", color = "default", className = "", ...props }: CardProps) {
  return (
    <div
      className={`ui-card ${className}`.trim()}
      data-variant={variant === "default" ? undefined : variant}
      data-color={color === "default" ? undefined : color}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`ui-card-header ${className}`.trim()} {...props} />;
}

export function CardTitle({ className = "", ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={`ui-card-title ${className}`.trim()} {...props} />;
}

export function CardBody({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`ui-card-body ${className}`.trim()} {...props} />;
}

export function CardFooter({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`ui-card-footer ${className}`.trim()} {...props} />;
}
