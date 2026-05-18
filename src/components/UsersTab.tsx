'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Users, Shield, AlertTriangle, Lock, Unlock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserAccount } from '@/lib/types';

export function UsersTab() {
  const { state, dispatch, addChange } = useApp();
  const users = state.users;

  const updateUser = (id: string, field: keyof UserAccount, value: string) => {
    const updated = users.map((u) =>
      u.id === id ? { ...u, [field]: value } : u
    );
    dispatch({ type: 'SET_USERS', payload: updated });
    const user = users.find((u) => u.id === id);
    addChange('modified', `User "${user?.name}"`, `Updated ${field}`);
  };

  const removeUser = (id: string) => {
    if (users.length <= 1) {
      return;
    }
    const user = users.find((u) => u.id === id);
    const updated = users.filter((u) => u.id !== id);
    dispatch({ type: 'SET_USERS', payload: updated });
    addChange('removed', `User "${user?.name}"`, 'Removed from list');
  };

  const toggleEncrypted = (id: string) => {
    const updated = users.map((u) =>
      u.id === id ? { ...u, encrypted: !u.encrypted } : u
    );
    dispatch({ type: 'SET_USERS', payload: updated });
    const user = users.find((u) => u.id === id);
    addChange('modified', `User "${user?.name}"`, `Password encryption toggled`);
  };

  const addUser = () => {
    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: 'NewUser',
      password: '',
      group: 'Users',
    };
    dispatch({ type: 'SET_USERS', payload: [...users, newUser] });
    addChange('added', 'User "NewUser"', 'Added new user account');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Users size={20} className="text-accent" />
          <h2 className="text-lg font-semibold">User Accounts</h2>
          <span className="text-xs text-text-dim ml-2">
            {users.length} {users.length === 1 ? 'account' : 'accounts'}
          </span>
        </div>
        <button
          onClick={addUser}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition-all"
        >
          <UserPlus size={16} />
          Add User
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        {users.map((user, idx) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ delay: idx * 0.05 }}
            className="p-4 rounded-xl bg-surface border border-border"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-text-dim font-medium">
                  Username
                </label>
                <input
                  type="text"
                  value={user.name}
                  onChange={(e) => updateUser(user.id, 'name', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors"
                  placeholder="Username"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-text-dim font-medium">
                  Password
                </label>
                <input
                  type="text"
                  value={user.password}
                  onChange={(e) =>
                    updateUser(user.id, 'password', e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors"
                  placeholder="Leave blank for no password"
                />
                {!user.password && (
                  <p className="text-xs text-gold flex items-center gap-1 mt-1">
                    <AlertTriangle size={10} />
                    No password set
                  </p>
                )}
                {user.password && (
                  <button
                    onClick={() => toggleEncrypted(user.id)}
                    className={`mt-1.5 flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-all ${
                      user.encrypted
                        ? 'bg-amber-950/40 text-amber-400 border border-amber-500/20'
                        : 'bg-zinc-800/40 text-zinc-400 border border-zinc-700/30 hover:text-zinc-300'
                    }`}
                  >
                    {user.encrypted ? <Lock size={11} /> : <Unlock size={11} />}
                    {user.encrypted ? 'Encrypted (Base64)' : 'Plain text'}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-text-dim font-medium">
                  Group
                </label>
                <select
                  value={user.group}
                  onChange={(e) =>
                    updateUser(user.id, 'group', e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors appearance-none"
                >
                  <option value="Administrators">Administrators</option>
                  <option value="Users">Users</option>
                </select>
              </div>

              <div className="flex items-end justify-end gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                    user.group === 'Administrators'
                      ? 'bg-gold/10 text-gold border border-gold/20'
                      : 'bg-accent/10 text-accent border border-accent/20'
                  }`}
                >
                  {user.group === 'Administrators' ? (
                    <Shield size={12} />
                  ) : (
                    <Users size={12} />
                  )}
                  {user.group === 'Administrators' ? 'Admin' : 'User'}
                </span>
                <button
                  onClick={() => removeUser(user.id)}
                  disabled={users.length <= 1}
                  className="p-2 rounded-lg text-text-dim hover:text-danger hover:bg-danger/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Remove user"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
