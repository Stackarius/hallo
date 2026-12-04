import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-[0.01em]",
  {
    variants: {
      variant: {
        default: "border-border bg-white/5 text-muted-foreground",
        accent: "border-accent-line bg-accent-soft text-accent",
        warn: "border-[#4A3A22] bg-warning-soft text-warning",
        danger: "border-[#4A2A26] bg-danger-soft text-danger",
        success: "border-accent-line bg-accent-soft text-accent",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
