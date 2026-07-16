import { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`min-h-11 w-full rounded-2xl border border-zinc-200/80 bg-white px-3.5 py-2.5 text-[0.9rem] outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 ${
        props.className ?? ""
      }`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-2xl border border-zinc-200/80 bg-white px-3.5 py-2.5 text-[0.9rem] outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 ${
        props.className ?? ""
      }`}
    />
  );
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`min-h-11 w-full rounded-2xl border border-zinc-200/80 bg-white px-3.5 py-2.5 text-[0.92rem] outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 ${
        props.className ?? ""
      }`}
    />
  );
}

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`mt-3 min-h-11 w-full rounded-2xl bg-zinc-900 px-4 py-3 text-[0.92rem] font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 ${
        props.className ?? ""
      }`}
    />
  );
}
