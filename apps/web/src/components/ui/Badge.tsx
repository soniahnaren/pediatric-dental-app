import { HTMLAttributes } from 'react';
import { cva, VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill text-xs font-bold',
  {
    variants: {
      tone: {
        mint: 'bg-mint-50 text-mint-800',
        coral: 'bg-coral-50 text-coral-800',
        sky: 'bg-sky-50 text-sky-600',
        sun: 'bg-sun-50 text-sun-600',
        violet: 'bg-violet-50 text-violet-800',
        ink: 'bg-ink-50 text-ink-800',
        bubblegum: 'bg-bubblegum-50 text-bubblegum-600',
      },
    },
    defaultVariants: { tone: 'ink' },
  }
);

interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
