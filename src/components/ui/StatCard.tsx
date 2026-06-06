import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const statCardVariants = cva(
  'rounded-2xl p-5 transition-all duration-200 shadow-card hover:shadow-elevated',
  {
    variants: {
      variant: {
        default: 'bg-card border border-border',
        primary: 'gradient-primary text-primary-foreground',
        gradient: 'gradient-card border border-border',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

interface StatCardProps extends VariantProps<typeof statCardVariants> {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, variant, className }) => (
  <div className={cn(statCardVariants({ variant }), className, 'animate-fade-in')}>
    <div className="flex items-center justify-between mb-3">
      <span className={cn('text-sm font-medium', variant === 'primary' ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{title}</span>
      <div className={cn('rounded-xl p-2', variant === 'primary' ? 'bg-primary-foreground/20' : 'bg-muted')}>{icon}</div>
    </div>
    <p className="text-2xl font-bold">{value}</p>
    {change && <p className="text-xs mt-1 text-success">{change}</p>}
  </div>
);
