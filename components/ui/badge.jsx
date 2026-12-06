import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex w-fit max-w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-3 py-1 font-label text-label-sm text-center leading-snug transition-colors duration-state-change [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        positive:
          "bg-light-secondary-container text-light-on-secondary-container px-2.5 py-0.5 font-mono tabular-nums",
        negative:
          "bg-soft-clay-tint text-on-soft-clay px-2.5 py-0.5 font-mono tabular-nums",
        harvest:
          "bg-harvest-gold text-on-harvest-gold px-2.5 py-0.5",
        tertiary:
          "bg-light-tertiary-container text-light-on-tertiary-container",
        primaryContainer:
          "bg-light-primary-container text-light-on-primary-container",
        clay:
          "bg-soft-clay-tint text-on-soft-clay",
        darkPositive:
          "bg-dark-secondary-container text-dark-on-secondary-container px-2.5 py-0.5",
        glass:
          "glass-panel text-harvest-gold px-3.5 py-1.5",
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border-light-outline-variant text-forest-green",
      },
    },
    defaultVariants: {
      variant: "positive",
    },
  }
);

function Badge({ className, variant = "positive", render, ...props }) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

function LiveDotBadge({ label, dotColor = "bg-leaf-green", className }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-gutter-sm self-start px-3.5 py-1.5 rounded-full glass-panel",
        className
      )}
    >
      <span
        role="status"
        aria-label={label}
        className={cn("inline-block w-2.5 h-2.5 rounded-full shrink-0 animate-pulse", dotColor)}
      />
      <span className="font-label text-label-sm text-harvest-gold">{label}</span>
    </div>
  );
}

export { Badge, LiveDotBadge, badgeVariants };
