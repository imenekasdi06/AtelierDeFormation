import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible form field wrapper.
 * Associates the label with the input via htmlFor/id.
 * Links error messages via aria-describedby.
 */
export function FormField({
  id,
  label,
  error,
  required,
  hint,
  className,
  children,
}: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ms-1 text-destructive">*</span>
            <span className="sr-only"> (requis)</span>
          </>
        )}
      </Label>

      {/* Clone the child to inject aria attributes */}
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            id,
            'aria-required': required,
            'aria-invalid': !!error,
            'aria-describedby': cn(
              error ? errorId : undefined,
              hint ? hintId : undefined,
            ) || undefined,
          } as React.HTMLAttributes<HTMLElement>);
        }
        return child;
      })}

      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
