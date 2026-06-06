import React from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';

type InputType = 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'select' | 'checkbox-group' | 'textarea' | 'file' | 'search' | 'phone';

interface InputOption {
  value: string;
  label: string;
}

interface UniversalInputProps {
  type: InputType;
  name: string;
  label?: string;
  placeholder?: string;
  options?: InputOption[];
  accept?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  registration?: UseFormRegisterReturn;
  error?: string;
  icon?: LucideIcon;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
}

const baseClasses = 'w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed';

export const UniversalInput: React.FC<UniversalInputProps> = ({
  type, name, label, placeholder, options, accept, required, disabled, className = '',
  registration, error, icon: Icon, value, onChange,
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  const inputProps = {
    id: name,
    disabled,
    className: `${baseClasses} ${Icon ? 'pl-10' : ''} ${error ? 'border-destructive ring-1 ring-destructive' : ''} ${className}`,
    placeholder: placeholder || label,
    ...(registration || {}),
    ...(value !== undefined ? { value } : {}),
    ...(onChange && !registration ? { onChange } : {}),
  };

  const renderInput = () => {
    if (type === 'select' && options) {
      return (
        <select {...inputProps} className={`${inputProps.className} appearance-none`}>
          <option value="">{placeholder || `-- ${label} --`}</option>
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }

    if (type === 'checkbox-group' && options) {
      return (
        <div className={`grid gap-2 sm:grid-cols-2 ${className}`}>
          {options.map(o => (
            <label key={o.value} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground">
              <input
                {...(registration || {})}
                type="checkbox"
                value={o.value}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      );
    }

    if (type === 'textarea') {
      return <textarea {...inputProps} rows={4} />;
    }

    if (type === 'password') {
      return (
        <div className="relative">
          {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />}
          <input {...inputProps} type={showPassword ? 'text' : 'password'} className={`${inputProps.className} pr-10`} />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      );
    }

    if (type === 'search') {
      return (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input {...inputProps} type="text" className={`${baseClasses} pl-10 ${className}`} />
        </div>
      );
    }

    if (type === 'file') {
      return <input {...inputProps} type="file" accept={accept} className={`${inputProps.className} file:mr-3 file:border-0 file:bg-primary file:text-primary-foreground file:rounded-lg file:px-3 file:py-1 file:text-sm file:font-medium file:cursor-pointer`} />;
    }

    return (
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />}
        <input {...inputProps} type={type} />
      </div>
    );
  };

  return (
    <div className="space-y-1.5">
      {label && type !== 'search' && (
        <label htmlFor={name} className="block text-sm font-medium text-foreground">
          {label} {required && <span className="text-destructive">*</span>}
        </label>
      )}
      {renderInput()}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
};
