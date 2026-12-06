"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/components/LanguageProvider";

function Input({ className, type, ...props }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-warm-cream placeholder:text-light-outline transition-colors duration-state-change outline-none focus-visible:border-forest-green focus-visible:ring-2 focus-visible:ring-harvest-gold/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-light-error aria-invalid:ring-2 aria-invalid:ring-light-error/20",
        className
      )}
      {...props}
    />
  );
}

function InputField({
  id,
  label,
  labelAction,
  icon: Icon,
  type = "text",
  className,
  inputClassName,
  ...props
}) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className={cn("flex flex-col gap-gutter-xs w-full", className)}>
      {(label || labelAction) && (
        <div className="flex items-center justify-between gap-gutter-sm">
          {label && (
            <label htmlFor={id} className="font-label text-label-lg text-forest-green">
              {label}
            </label>
          )}
          {labelAction}
        </div>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
        )}
        <Input
          id={id}
          type={resolvedType}
          className={cn(
            Icon && "pl-10",
            isPassword && "pr-10",
            inputClassName
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t("common.hidePassword") : t("common.showPassword")}
            className="absolute right-3 text-light-on-surface-variant hover:text-forest-green transition-colors duration-state-change"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export { Input, InputField };
