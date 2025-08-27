import { forwardRef } from 'react'
import { cn } from '../../utils/helpers'

const Input = forwardRef(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn('form-input', className)}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = 'Input'

const Textarea = forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn('form-textarea', className)}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = 'Textarea'

const Label = forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('form-label', className)}
    {...props}
  />
))
Label.displayName = 'Label'

export { Input, Textarea, Label }
