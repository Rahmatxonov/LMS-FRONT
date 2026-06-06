import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, Search, KeyRound, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStudents, useAdminResetPassword, useStaff } from '@/hooks/useApi';

const ResetPasswords: React.FC = () => {
  const { t } = useTranslation();

  const { data: students = [], isLoading: isLoadingStudents } = useStudents();
  const { data: staff = [], isLoading: isLoadingStaff } = useStaff();
  const resetPassword = useAdminResetPassword();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');

  const getRoleLabel = (role: string) => {
    if (role === 'student') return t('resetPassword.roleStudent');
    if (role === 'teacher') return t('resetPassword.roleTeacher');
    if (role === 'admin') return t('resetPassword.roleAdmin');
    return t('resetPassword.roleStaff');
  };

  const allUsers = useMemo(() => {
    const list: any[] = [];

    students.forEach((s: any) => {
      list.push({
        userId: s.userId || s.user,
        name: `${s.firstName} ${s.lastName}`,
        email: s.email,
        phone: s.phone,
        role: 'student',
      });
    });

    staff.forEach((st: any) => {
      list.push({
        userId: st.userId || st.user,
        name: `${st.firstName} ${st.lastName}`,
        email: st.email,
        phone: st.phone || '-',
        role: st.role,
      });
    });

    return list.filter(u => !!u.userId);
  }, [students, staff]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return [];
    const lower = searchQuery.toLowerCase();
    return allUsers.filter(u =>
      u.name.toLowerCase().includes(lower) ||
      (u.email && u.email.toLowerCase().includes(lower)) ||
      (u.phone && u.phone.includes(lower))
    ).slice(0, 10);
  }, [allUsers, searchQuery]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !newPassword || newPassword.length < 6) return;
    try {
      await resetPassword.mutateAsync({
        user_id: selectedUser.userId,
        new_password: newPassword,
      });
      setNewPassword('');
      setSelectedUser(null);
      setSearchQuery('');
    } catch (e) {}
  };

  const isLoading = isLoadingStudents || isLoadingStaff;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-primary" />
          {t('resetPassword.title')}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t('resetPassword.subtitle')}
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground flex flex-col items-center">
            <RefreshCw className="h-8 w-8 animate-spin mb-4 text-primary" />
            <p>{t('resetPassword.loading')}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!selectedUser ? (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-foreground">
                  {t('resetPassword.searchLabel')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={t('resetPassword.searchPlaceholder')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>

                {searchQuery && (
                  <div className="border border-border rounded-xl divide-y divide-border overflow-hidden mt-2">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <button
                          key={user.userId}
                          onClick={() => setSelectedUser(user)}
                          className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center justify-between"
                        >
                          <div>
                            <p className="font-semibold text-foreground">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email || user.phone}</p>
                          </div>
                          <span className="text-xs font-medium px-2.5 py-1 bg-primary/10 text-primary rounded-full">
                            {getRoleLabel(user.role)}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-muted-foreground text-sm">
                        {t('resetPassword.notFound')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleReset} className="space-y-6">
                <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <div>
                    <p className="text-xs text-primary font-medium mb-1">{t('resetPassword.selectedUser')}</p>
                    <p className="font-bold text-foreground text-lg">{selectedUser.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedUser.email || selectedUser.phone} • {getRoleLabel(selectedUser.role)}
                    </p>
                  </div>
                  <Button type="button" variant="ghost" onClick={() => setSelectedUser(null)} className="text-muted-foreground">
                    {t('resetPassword.changeUser')}
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    {t('resetPassword.newPasswordLabel')}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <KeyRound className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder={t('resetPassword.passwordHint')}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium tracking-wider"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={!newPassword || newPassword.length < 6 || resetPassword.isPending}
                    className="rounded-xl px-8"
                  >
                    {resetPassword.isPending ? t('resetPassword.saving') : t('resetPassword.submit')}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswords;
