import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useLangStore } from '@/store/langStore';
import { Sun, Moon, Globe, User, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UniversalInput } from '@/components/ui/UniversalInput';
import { toast } from 'sonner';

const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const { lang, setLang } = useLangStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const langs = [
    { code: 'uz' as const, label: "O'zbekcha" },
    { code: 'ru' as const, label: 'Русский' },
    { code: 'en' as const, label: 'English' },
  ];

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Barcha maydonlarni to'ldiring");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Yangi parollar mos kelmaydi');
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
      return;
    }
    setPasswordLoading(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success("Parol muvaffaqiyatli o'zgartirildi");
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>

      {/* Profile */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><User className="h-5 w-5 text-primary" /> {t('settings.profile')}</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">{t('common.name')}</span><span className="font-medium">{user?.firstName} {user?.lastName}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">{t('common.email')}</span><span className="font-medium">{user?.email}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">{t('common.phone')}</span><span className="font-medium">{user?.phone}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Role</span><span className="font-medium capitalize">{user?.role}</span></div>
        </div>
      </div>

      {/* Language */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> {t('settings.language')}</h3>
        <div className="flex gap-2">
          {langs.map(l => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); i18n.changeLanguage(l.code); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                lang === l.code ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >{l.label}</button>
          ))}
        </div>
      </div>

      {/* Theme */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          {theme === 'dark' ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />} {t('settings.theme')}
        </h3>
        <div className="flex gap-2">
          <button onClick={() => { useThemeStore.getState().setTheme('light'); }} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${theme === 'light' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
            <Sun className="h-4 w-4 inline mr-2" />{t('settings.lightMode')}
          </button>
          <button onClick={() => { useThemeStore.getState().setTheme('dark'); }} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${theme === 'dark' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
            <Moon className="h-4 w-4 inline mr-2" />{t('settings.darkMode')}
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Lock className="h-5 w-5 text-primary" /> {t('settings.changePassword')}</h3>
        <div className="space-y-4">
          <UniversalInput
            type="password"
            name="currentPassword"
            label="Joriy parol"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            required
          />
          <UniversalInput
            type="password"
            name="newPassword"
            label="Yangi parol"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            required
          />
          <UniversalInput
            type="password"
            name="confirmPassword"
            label="Yangi parolni tasdiqlang"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
          />
          <Button onClick={handlePasswordChange} disabled={passwordLoading} className="rounded-xl gap-2">
            {passwordLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('settings.changePassword')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
