'use client';

import { Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { UserDTO } from '@/lib/types';

export function AdminUsersManager() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Failed to load users.');
      else setUsers(data.users || []);
    } catch {
      setError('Network error loading users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUser = async (
    id: string,
    patch: { status?: UserDTO['status']; role?: UserDTO['role'] }
  ) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Could not update user.');
    else {
      setNotice('User account updated.');
      await loadUsers();
    }
  };

  const deleteUser = async (id: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Could not delete user.');
    else {
      setNotice('User account and associated comments removed.');
      await loadUsers();
    }
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Registered Users
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Manage reader roles, account status (active, suspended, banned), and removals.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or email..."
          className="px-3 py-2 text-xs bg-white border border-[#E4E4E7] rounded-lg w-64"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading users">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 bg-[#E4E4E7] rounded" />
                  <div className="h-2.5 w-44 bg-[#F4F4F5] rounded" />
                </div>
                <div className="h-7 w-24 bg-[#F4F4F5] rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#52525B]">
            No registered reader accounts found.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
                <th className="p-3.5">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-sm">
              {filtered.map((u) => (
                <tr key={u._id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5">
                    <p className="font-medium text-[#09090B]">{u.name}</p>
                    <p className="text-xs text-[#52525B]">{u.email}</p>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUser(u._id, {
                          role: e.target.value as UserDTO['role'],
                        })
                      }
                      aria-label={`Role for ${u.name}`}
                      className="px-2.5 py-1 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded"
                    >
                      <option value="reader">Reader</option>
                      <option value="contributor">Contributor</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={u.status}
                      onChange={(e) =>
                        updateUser(u._id, {
                          status: e.target.value as UserDTO['status'],
                        })
                      }
                      aria-label={`Status for ${u.name}`}
                      className="px-2.5 py-1 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded"
                    >
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="banned">Banned</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteUser(u._id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                      aria-label={`Delete ${u.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
