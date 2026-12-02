import { cn } from "cn";

function SelectField({ id, label, options = [], className, selectClassName, ...props }) {
  return (
    <label htmlFor={id} className={cn("flex flex-col gap-gutter-xs w-full", className)}>
      {label && <span className="font-label text-label-lg text-forest-green">{label}</span>}
      <select
        id={id}
        className={cn(
          "w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-warm-cream transition-colors duration-state-change outline-none focus:border-forest-green focus:ring-2 focus:ring-harvest-gold/50",
          selectClassName
        )}
        {...props}
      >
        {options.map((opt) => {
          const value = typeof opt === "string" ? opt : opt.value;
          const text = typeof opt === "string" ? opt : opt.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export { SelectField };
