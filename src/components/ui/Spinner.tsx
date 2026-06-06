import React from 'react';
import { Loader2 } from 'lucide-react';

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => (
  <Loader2 className={`animate-spin text-primary ${sizeClasses[size]} ${className}`} />
);

export const FullPageSpinner: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <Spinner size="lg" />
  </div>
);
