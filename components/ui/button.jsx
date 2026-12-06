import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-label text-label-lg text-center max-w-full transition-all duration-state-change ease-state-change outline-none select-none focus-visible:border-forest-green focus-visible:ring-2 focus-visible:ring-harvest-gold/60 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        harvest:
          "rounded-full bg-harvest-gold text-on-harvest-gold shadow-md hover:-translate-y-0.5 hover:bg-harvest-gold/95",
        harvestTile:
          "rounded-xl bg-harvest-gold text-on-harvest-gold shadow-md hover:-translate-y-0.5 hover:bg-harvest-gold/95",
        glass:
          "rounded-full glass-panel text-on-forest-green hover:-translate-y-0.5 hover:border-harvest-gold/50",
        emerald:
          "rounded-full bg-light-secondary text-light-on-secondary shadow-md hover:-translate-y-0.5 hover:bg-light-secondary/90",
        creamOutline:
          "rounded-full bg-light-surface-container-lowest border-light-outline-variant text-on-warm-cream shadow-sm hover:bg-light-surface-container",
        forest:
          "rounded-full bg-forest-green text-on-forest-green shadow-sm hover:bg-forest-surface-glass",
        default: "rounded-lg bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "rounded-lg border-border bg-background hover:bg-muted hover:text-foreground",
        secondary:
          "rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "rounded-lg hover:bg-muted hover:text-foreground",
        destructive:
          "rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20",
        link: "rounded-lg text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-10 gap-gutter-xs px-gutter-lg py-2.5",
        pill: "gap-gutter-xs px-gutter-lg py-2.5",
        tile: "gap-gutter-sm px-gutter-lg py-3",
        sm: "min-h-8 gap-1 px-3 py-1.5 text-label-sm",
        lg: "min-h-11 gap-gutter-sm px-gutter-xl py-3",
        xs: "min-h-6 gap-1 px-2 py-1 text-xs",
        icon: "size-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "harvest",
      size: "pill",
    },
  }
);

function Button({ className, variant = "harvest", size = "pill", ...props }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
