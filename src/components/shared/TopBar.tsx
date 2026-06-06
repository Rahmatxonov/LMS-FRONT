import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useLangStore } from '@/store/langStore';
import { Sun, Moon, Menu } from 'lucide-react';
import { NotificationBell } from '@/components/shared/NotificationBell';

export const TopBar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { lang, setLang } = useLangStore();

  if (!user) return null;

  const langs = [{ code: 'uz', label: 'UZ' }, { code: 'ru', label: 'RU' }, { code: 'en', label: 'EN' }] as const;

  return (
    <header className="sticky top-0 z-30 glass border-b border-border px-4 md:px-6">
      <div className="flex items-center justify-between h-14">
        {/* Mobile: logo */}
        <div className="flex items-center gap-3 md:hidden">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">L</div>
          <span className="font-bold text-foreground">LMS Pro</span>
        </div>

        {/* Desktop: greeting */}
        <div className="hidden md:block">
          <p className="text-sm text-muted-foreground">{t('dashboard.welcome')},</p>
          <p className="text-sm font-semibold text-foreground">{user.firstName} {user.lastName}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Lang (mobile) */}
          <div className="flex md:hidden gap-0.5 bg-muted rounded-lg p-0.5">
            {langs.map(l => (
              <button
                key={l.code}
                onClick={() => { setLang(l.code); i18n.changeLanguage(l.code); }}
                className={`px-2 py-1 text-xs rounded-md font-medium transition-colors ${
                  lang === l.code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                }`}
              >{l.label}</button>
            ))}
          </div>

          {/* Theme (mobile) */}
          <button onClick={toggleTheme} className="md:hidden p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Notifications */}
          <NotificationBell />

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
            {user.firstName[0]}{user.lastName[0]}
          </div>
        </div>
      </div>
    </header>
  );
};
