'use client';

import { motion } from 'framer-motion';
import { UserPlus, Trash2, Lock, Unlock, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';
import { CustomSelect } from '@/components/CustomSelect';

export function UsersTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleAddUser = () => {
    const newUser = { id: `user-${Date.now()}`, name: '', password: '', group: 'Administrators' as const, encrypted: false };
    dispatch({ type: 'SET_USERS', payload: [...state.users, newUser] });
    addChange('added', t('users.change.added'), '');
  };

  const handleRemoveUser = (idx: number) => {
    const name = state.users[idx]?.name || '';
    const updated = state.users.filter((_, i) => i !== idx);
    dispatch({ type: 'SET_USERS', payload: updated });
    addChange('removed', t('users.change.removed'), name);
  };

  const handleUpdateUser = (idx: number, field: string, value: string | boolean) => {
    const updated = state.users.map((u, i) => i === idx ? { ...u, [field]: value } : u);
    dispatch({ type: 'SET_USERS', payload: updated });
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users size={24} className="text-accent" />
          <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('users.title')}</h2>
        </div>
        <button
          onClick={handleAddUser}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 text-base font-medium transition-all"
        >
          <UserPlus size={18} />
          {t('users.add')}
        </button>
      </div>

      {state.users.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 text-text-dim text-base border border-dashed border-border rounded-2xl"
        >
          {t('users.noUsers')}
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {state.users.map((user, idx) => {
          const isEncrypted = user.password.includes('==') && user.encrypted;
          return (
            <motion.div
              key={user.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.25 }}
              className="relative p-8 rounded-2xl bg-surface border border-border hover:border-accent/30 transition-all"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm font-semibold text-text-dim uppercase tracking-wider">
                  {t('users.account')} {idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      handleUpdateUser(idx, 'encrypted', !user.encrypted);
                      addChange('modified', t('users.change.password'), user.encrypted ? t('common.disabled') : t('common.enabled'));
                    }}
                    className={`p-2 rounded-lg transition-all ${user.encrypted ? 'text-gold bg-gold/10' : 'text-text-dim hover:text-text'}`}
                    title={user.encrypted ? t('users.encryptedOn') : t('users.encryptedOff')}
                  >
                    {user.encrypted ? <Lock size={16} /> : <Unlock size={16} />}
                  </button>
                  <button
                    onClick={() => handleRemoveUser(idx)}
                    className="p-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm text-text-dim mb-2 block">{t('users.fields.username')}</label>
                  <input
                    type="text"
                    value={user.name}
                    onChange={(e) => {
                      handleUpdateUser(idx, 'name', e.target.value);
                      addChange('modified', t('users.fields.username'), e.target.value);
                    }}
                    className="w-full bg-surface-dark border border-border rounded-xl px-4 h-12 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all"
                    placeholder={t('users.placeholder')}
                  />
                </div>
                <div>
                  <label className="text-sm text-text-dim mb-2 block">{t('users.fields.password')}</label>
                  <div className="relative">
                    <input
                      type={isEncrypted ? 'text' : 'password'}
                      value={user.password}
                      onChange={(e) => handleUpdateUser(idx, 'password', e.target.value)}
                      className="w-full bg-surface-dark border border-border rounded-xl px-4 h-12 pr-10 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all font-mono"
                      placeholder="••••••••"
                    />
                    {isEncrypted && (
                      <Lock size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gold" />
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-text-dim mb-2 block">{t('users.fields.group')}</label>
                  <CustomSelect
                    value={user.group}
                    onChange={(v) => handleUpdateUser(idx, 'group', v)}
                    options={[
                      { value: 'Administrators', label: t('users.group.admin') },
                      { value: 'Users', label: t('users.group.user') },
                      { value: 'Guests', label: t('users.group.guest') },
                    ]}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
