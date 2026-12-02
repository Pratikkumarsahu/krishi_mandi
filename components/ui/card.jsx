import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "cn";

const cardVariants = cva("flex flex-col rounded-2xl transition-all duration-card-hover ease-card-hover", {
  variants: {
    variant: {
      elevated:
        "bg-light-surface-container-lowest text-on-warm-cream border border-light-outline-variant/40 cream-shadow p-gutter-lg gap-gutter-md",
      interactive:
        "bg-light-surface-container-lowest text-on-warm-cream border border-light-outline-variant/40 cream-shadow p-gutter-lg gap-gutter-md hover:-translate-y-1",
      featured:
        "bg-forest-green text-on-forest-green border border-dark-outline-variant/60 shadow-xl grain-overlay p-gutter-lg gap-gutter-md",
      glass:
        "glass-panel text-on-forest-green p-gutter-lg gap-gutter-md",
      subdued:
        "bg-light-surface-container-low text-on-warm-cream border border-light-outline-variant/40 p-gutter-md gap-gutter-sm",
    },
  },
  defaultVariants: {
    variant: "elevated",
  },
});

function Card({ className, variant = "elevated", ...props }) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-start justify-between gap-gutter-sm", className)}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }) {
  return (
    <h3
      data-slot="card-title"
      className={cn("font-headline text-headline-md leading-snug", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }) {
  return (
    <p
      data-slot="card-description"
      className={cn("font-body text-body-md text-light-on-surface-variant", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }) {
  return (
    <div
      data-slot="card-action"
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }) {
  return (
    <div data-slot="card-content" className={cn("flex flex-col gap-gutter-sm", className)} {...props} />
  );
}

function CardFooter({ className, ...props }) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center justify-between gap-gutter-sm pt-gutter-sm", className)}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  cardVariants,
};
