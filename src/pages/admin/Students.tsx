import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useStudents, useCreateStudent, useUpdateStudent, useDeleteStudent, useBranches, useGroups } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import { z } from 'zod';
import { ChevronLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Column } from '@/types';

const studentSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(9),
  email: z.string().email(),
  pnfl: z.string().min(14).max(14),
});

const AdminStudents: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();
  
  const isSuperadmin = user?.role === 'superadmin';
  const canSeeBranches = user?.role === 'superadmin' || user?.role === 'admin';

  const { data: branches = [], isLoading: isBranchesLoading } = useBranches(canSeeBranches);
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: students = [], isLoading: isStudentsLoading } = useStudents();

  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();

  const [selectedGroup, setSelectedGroup] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [branchFilter, setBranchFilter] = useState('');

  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);

  const visibleGroups = useMemo(() => {
    let list = isSuperadmin || user?.role === 'admin' || !user?.branchId
      ? groups
      : groups.filter(g => g.branchId === user.branchId);
    if (canSeeBranches && branchFilter) list = list.filter(g => g.branchId === branchFilter);
    return list;
  }, [groups, user, isSuperadmin, canSeeBranches, branchFilter]);

  React.useEffect(() => {
    const groupId = searchParams.get('groupId');
    if (!groupId || selectedGroup) return;

    const group = visibleGroups.find(g => g.id === groupId);
    if (group) setSelectedGroup(group);
  }, [searchParams, selectedGroup, visibleGroups]);

  const studentsByGroup = useMemo(() => {
    const map: Record<string, any[]> = {};
    groups.forEach(g => {
      map[g.id] = students.filter(s => s.groupId === g.id);
    });
    return map;
  }, [groups, students]);

  const columns: Column<any>[] = [
    { key: 'firstName', label: t('student.firstName') },
    { key: 'lastName', label: t('student.lastName') },
    { key: 'phone', label: t('common.phone') },
    { key: 'paymentStatus', label: t('student.paymentStatus'), type: 'badge' },
  ];

  const fields = [
    { type: 'text' as const, name: 'firstName', label: t('student.firstName'), required: true },
    { type: 'text' as const, name: 'lastName', label: t('student.lastName'), required: true },
    { type: 'phone' as const, name: 'phone', label: t('common.phone'), required: true },
    { type: 'email' as const, name: 'email', label: t('common.email'), required: true },
    { type: 'text' as const, name: 'pnfl', label: 'JShShIR (PNFL)', required: true },
  ];

  const handleSubmit = async (formData: any) => {
    if (!selectedGroup) return;
    try {
      if (editItem) {
        await updateStudent.mutateAsync({ id: editItem.id, payload: { ...formData, groupId: selectedGroup.id } });
      } else {
        await createStudent.mutateAsync({ ...formData, groupId: selectedGroup.id });
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  if (!selectedGroup) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="text-xl font-bold text-foreground">{t('sidebar.students')}</h1>
        <p className="text-sm text-muted-foreground">{t('common.selectGroup')}</p>

        {canSeeBranches && branches.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setBranchFilter('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                !branchFilter ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {t('branch.all')}
            </button>
            {branches.map(b => (
              <button
                key={b.id}
                onClick={() => setBranchFilter(b.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  branchFilter === b.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGroups.map(g => (
            <button
              key={g.id}
              onClick={() => {
                setSelectedGroup(g);
                setSearchParams({ groupId: g.id });
              }}
              className="bg-card border border-border rounded-2xl p-5 text-left hover:border-primary/50 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{g.name}</h3>
                  <p className="text-xs text-muted-foreground truncate">{g.courseName}</p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                {canSeeBranches && <p>🏢 {branchMap[g.branchId] || '-'}</p>}
                <p>👨‍🏫 {g.teacherName}</p>
                <p>👥 {(studentsByGroup[g.id] || []).length} {t('common.students')}</p>
              </div>
            </button>
          ))}
          {visibleGroups.length === 0 && (
            <p className="col-span-full text-center text-sm text-muted-foreground py-8">{t('common.noData')}</p>
          )}
        </div>
      </div>
    );
  }

  const groupStudents = studentsByGroup[selectedGroup.id] || [];

  return (
    <>
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelectedGroup(null);
            setSearchParams({});
          }}
          className="gap-1 text-muted-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> {t('common.back')}
        </Button>
      </div>
      <CRUDManager
        title={`${selectedGroup.name} — ${t('sidebar.students')}`}
        data={groupStudents}
        columns={columns}
        isLoading={isStudentsLoading}
        searchable
        searchKeys={['firstName', 'lastName', 'phone']}
        exportFilename={`students_${selectedGroup.name}`}
        onCreate={() => { setEditItem(null); setModalOpen(true); }}
        onEdit={row => { setEditItem(row); setModalOpen(true); }}
        onDelete={async (id) => {
          try {
            await deleteStudent.mutateAsync(id);
          } catch (e) {}
        }}
        filters={[{
          key: 'paymentStatus',
          label: t('student.paymentStatus'),
          options: [
            { value: '', label: t('common.all') },
            { value: 'paid', label: t('student.paid') },
            { value: 'partial', label: t('student.partial') },
            { value: 'unpaid', label: t('student.unpaid') },
          ],
        }]}
      />
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? t('common.edit') : t('common.add')}
        schema={studentSchema}
        fields={fields}
        defaultValues={editItem || undefined}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminStudents;
