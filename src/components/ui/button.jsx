import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-primary via-indigo-500 to-secondary text-primary-foreground hover:shadow-2xl hover:shadow-primary/50 hover:from-primary/90 hover:via-indigo-400 hover:to-secondary/90 active:scale-95 dark:hover:shadow-primary/30",
        destructive: "bg-gradient-to-r from-destructive to-red-600 text-destructive-foreground hover:from-destructive/90 hover:to-red-600/90 hover:shadow-lg active:scale-95",
        outline: "border-2 border-primary bg-background hover:bg-primary/10 hover:text-primary hover:border-primary transition-smooth dark:hover:border-secondary",
        secondary: "bg-gradient-to-r from-secondary to-cyan-400 text-secondary-foreground hover:from-secondary/90 hover:to-cyan-400/90 hover:shadow-lg hover:shadow-secondary/40 active:scale-95 dark:hover:shadow-secondary/20",
        ghost: "hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/20 dark:text-secondary",
        link: "text-primary underline-offset-4 hover:underline dark:text-secondary",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-lg px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
)
Button.displayName = "Button"

export { Button, buttonVariants }
