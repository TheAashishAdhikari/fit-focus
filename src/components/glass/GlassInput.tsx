import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const field =
  cn(
    "w-full min-h-[44px] rounded-[0.9rem] border border-[color:var(--glass-border)] bg-[color:var(--surface)] px-3.5 py-2 text-[0.95rem] font-medium tracking-[-0.02em] text-[color:var(--text-primary)] outline-none transition-[border-color,box-shadow,background-color] duration-200",
    "placeholder:text-[color:var(--text-muted)]",
    "focus:border-[rgba(var(--accent-rgb),0.52)] focus:ring-2 focus:ring-[color:var(--ring)]"
  );

export function GlassTextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(field, props.className)} />;
}

export function GlassTextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        field,
        "min-h-[96px] resize-none rounded-[1.1rem] px-3.5 py-3",
        props.className
      )}
    />
  );
}

export function GlassSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(field, props.className)} />;
}
