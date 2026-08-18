const variants = {
  error:
    'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-300',
  warning:
    'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-200',
  info: 'bg-primary/10 border-primary/20 text-foreground',
}

export function Alert({ variant = 'error', className = '', children }) {
  return (
    <div className={`p-3 border rounded-lg text-sm ${variants[variant]} ${className}`}>
      {children}
    </div>
  )
}
