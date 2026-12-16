import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#E89A52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EE] cursor-pointer active:translate-y-px",
  {
    variants: {
      variant: {
        default: "bg-[#1A110C] text-[#F7F3EE] hover:bg-[#2F2017]",
        accent: "bg-[#C4661F] text-white hover:bg-[#A85416]",
        destructive: "bg-[#BE123C] text-white hover:bg-[#9F1239]",
        outline:
          "border border-[#1A110C]/25 bg-white text-[#1A110C] hover:border-[#1A110C] hover:bg-[#F7F3EE]",
        secondary:
          "border border-[#E2D7CC] bg-[#EFE8DF] text-[#1A110C] hover:border-[#1A110C]/50 hover:bg-white",
        ghost: "text-[#1A110C] hover:bg-[#EFE8DF]",
        link: "text-[#B85D19] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-4 py-2.5",
        sm: "min-h-10 rounded-md px-3.5 py-2 text-xs",
        lg: "min-h-12 rounded-lg px-6 py-3 text-[15px]",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
