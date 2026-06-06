import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { useAuthStore, getRolePath } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useLangStore } from '@/store/langStore';
import { UniversalInput } from '@/components/ui/UniversalInput';
import { Button } from '@/components/ui/button';
import { Sun, Moon } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { login, isLoading, error, clearError, user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { lang, setLang } = useLangStore();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  React.useEffect(() => {
    if (user) navigate(getRolePath(user.role), { replace: true });
  }, [user]);

  const onSubmit = async (data: LoginForm) => {
    clearError();
    await login(data.email, data.password);
    const currentUser = useAuthStore.getState().user;
    if (currentUser) navigate(getRolePath(currentUser.role), { replace: true });
  };

  const langs = [{ code: 'uz', label: 'UZ' }, { code: 'ru', label: 'RU' }, { code: 'en', label: 'EN' }] as const;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {/* Theme & Lang in corner */}
      <div className="fixed top-4 right-4 flex items-center gap-2">
        <div className="flex gap-0.5 bg-muted rounded-lg p-0.5">
          {langs.map(l => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); i18n.changeLanguage(l.code); }}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                lang === l.code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >{l.label}</button>
          ))}
        </div>
        <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground">
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-2xl mx-auto mb-4 shadow-elevated">L</div>
          <h1 className="text-2xl font-bold text-foreground">LMS Pro</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('login.title')}</p>
        </div>

        {/* Form */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <UniversalInput
              type="email"
              name="email"
              label={t('login.email')}
              placeholder="admin@lms.uz"
              icon={Mail}
              registration={register('email')}
              error={errors.email?.message}
            />
            <UniversalInput
              type="password"
              name="password"
              label={t('login.password')}
              placeholder="••••••"
              icon={Lock}
              registration={register('password')}
              error={errors.password?.message}
            />
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm rounded-xl px-4 py-2.5">{error}</div>
            )}
            <Button type="submit" disabled={isLoading} className="w-full rounded-xl h-11 gap-2">
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('login.submit')}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2 text-center">Demo accounts:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { role: 'Superadmin', email: 'superadmin@lms.uz', pass: 'super123' },
                { role: 'Admin', email: 'admin@lms.uz', pass: 'admin123' },
                { role: 'Teacher', email: 'teacher@lms.uz', pass: 'teacher123' },
                { role: 'Student', email: 'student@lms.uz', pass: 'student123' },
                { role: 'Accountant', email: 'accountant@lms.uz', pass: 'acc123' },
              ].map(d => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => { login(d.email, d.pass).then(() => { const u = useAuthStore.getState().user; if (u) navigate(getRolePath(u.role)); }); }}
                  className="rounded-xl bg-muted px-3 py-2 text-left hover:bg-muted/80 transition-colors"
                >
                  <span className="font-medium text-foreground">{d.role}</span>
                  <br />
                  <span className="text-muted-foreground">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
