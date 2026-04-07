import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  rightElement?: React.ReactNode; // Untuk teks "Lupa password?"
}

export function Input({
  label,
  error,
  rightElement,
  id,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
        </label>
        {rightElement && <div>{rightElement}</div>}
      </div>
      <input
        id={id}
        className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 text-slate-800 placeholder:text-slate-400
          ${error ? "border-red-300 focus:ring-red-500" : "border-slate-200 focus:ring-brand-primary"}
        `}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500 font-medium">{error}</span>
      )}
    </div>
  );
}
