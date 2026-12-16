import * as React from "react"

import { cn } from "@/lib/utils"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-11 w-full min-w-0 rounded-lg border border-[#D4C6B8] bg-white px-3.5 py-2 text-base text-[#1A110C] transition-colors outline-none placeholder:text-[#786557] focus-visible:border-[#C4661F] focus-visible:ring-2 focus-visible:ring-[#C4661F]/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#EFE8DF] disabled:opacity-60",
          className,
        )}
        {...props}
      />
    )
  },
)
Input.displayName = "Input"

export { Input }
