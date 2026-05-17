import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-gray-100 text-gray-700',
  primary: 'bg-blue-100 text-blue-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger: 'bg-red-100 text-red-700',
  purple: 'bg-purple-100 text-purple-700',
};

export function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    PENDING: { variant: 'warning', label: 'Pending' },
    SENT: { variant: 'primary', label: 'Sent' },
    DELIVERED: { variant: 'success', label: 'Delivered' },
    FAILED: { variant: 'danger', label: 'Failed' },
    DRAFT: { variant: 'default', label: 'Draft' },
    ACTIVE: { variant: 'success', label: 'Active' },
    COMPLETED: { variant: 'purple', label: 'Completed' },
  };
  const { variant = 'default', label = status } = map[status] || {};
  return <Badge variant={variant}>{label}</Badge>;
}
