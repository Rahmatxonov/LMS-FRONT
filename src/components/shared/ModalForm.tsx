import React from 'react';
import { X, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodSchema } from 'zod';
import { useTranslation } from 'react-i18next';
import { UniversalInput } from '@/components/ui/UniversalInput';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface FieldConfig {
  type: 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'select' | 'checkbox-group' | 'textarea' | 'file' | 'search' | 'phone';
  name: string;
  label: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  accept?: string;
  required?: boolean;
  condition?: (values: any) => boolean;
}

interface ModalFormProps<T extends Record<string, any>> {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  onSubmit: (data: T) => Promise<void>;
  defaultValues?: Partial<T>;
  schema: ZodSchema<T>;
  fields: FieldConfig[];
  size?: 'sm' | 'md' | 'lg';
  submitLabel?: string;
}

export function ModalForm<T extends Record<string, any>>({
  isOpen, onClose, title, onSubmit, defaultValues, schema, fields, size = 'md', submitLabel,
}: ModalFormProps<T>) {
  const { t } = useTranslation();
  const [loading, setLoading] = React.useState(false);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as any,
  });

  const formValues = watch();

  React.useEffect(() => {
    if (isOpen) reset(defaultValues as any);
  }, [isOpen, defaultValues]);

  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

  const handleFormSubmit = async (data: T) => {
    setLoading(true);
    try {
      await onSubmit(data);
      onClose();
    } catch (error: any) {
      let errorMsg = "Amalni bajarishda xatolik yuz berdi";
      if (error?.response?.data) {
        const data = error.response.data;
        if (typeof data === 'string') {
          errorMsg = data;
        } else if (typeof data === 'object') {
          if (data.detail) {
            errorMsg = data.detail;
          } else if (data.error) {
            errorMsg = data.error;
          } else {
            errorMsg = Object.entries(data)
              .map(([key, val]) => {
                const message = Array.isArray(val) ? val.join(', ') : String(val);
                return `${key}: ${message}`;
              })
              .join(' | ');
          }
        }
      } else if (error?.message) {
        errorMsg = error.message;
      }
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`bg-card rounded-t-2xl md:rounded-2xl shadow-elevated w-full ${sizeClasses[size]} mx-0 md:mx-4 max-h-[90vh] overflow-y-auto animate-slide-up md:animate-scale-in`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-muted transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 space-y-4">
          {fields.filter(field => !field.condition || field.condition(formValues)).map(field => (
            <UniversalInput
              key={field.name}
              type={field.type}
              name={field.name}
              label={field.label}
              placeholder={field.placeholder}
              options={field.options}
              accept={field.accept}
              required={field.required}
              registration={register(field.name as any)}
              error={(errors as any)[field.name]?.message}
            />
          ))}
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">{t('common.cancel')}</Button>
            <Button type="submit" disabled={loading} className="rounded-xl gap-2">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitLabel || t('common.save')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
