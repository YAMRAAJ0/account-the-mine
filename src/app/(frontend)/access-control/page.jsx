'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  FaUserShield,
  FaUserPlus,
  FaSearch,
  FaTrash,
  FaEdit,
  FaKey,
  FaShieldAlt,
  FaUsers,
  FaSave,
  FaTimes,
  FaLock,
} from 'react-icons/fa';
import { formatDate, formatTime } from '../components/dateformate';
import AppLoader from '../components/AppLoader';

const ROLE_OPTIONS = ['admin', 'manager', 'staff', 'guest'];
const EDITABLE_ROLES = ['manager', 'staff', 'guest'];
const ACTIONS = ['read', 'create', 'update', 'delete'];

const ROLE_BADGES = {
  admin: 'bg-slate-900 text-amber-400 border-slate-800',
  manager: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  staff: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  guest: 'bg-amber-50 text-amber-700 border-amber-200',
};

const AccessControlPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'permissions'
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  // Users state
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Create/Edit modal state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ email: '', password: '', role: 'staff' });
  const [savingUser, setSavingUser] = useState(false);

  // Delete modal state
  const [userToDelete, setUserToDelete] = useState(null);
  const [deletingUser, setDeletingUser] = useState(false);

  // Permissions state
  const [permissions, setPermissions] = useState({});
  const [collections, setCollections] = useState([]);
  const [selectedRole, setSelectedRole] = useState('manager');
  const [savingPerms, setSavingPerms] = useState(false);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, permsRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/permissions'),
      ]);
      setUsers(usersRes.data.docs || []);
      setPermissions(permsRes.data.permissions || {});
      setCollections(permsRes.data.collections || []);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to load access control data.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) {
        setLoading(false);
        return;
      }
      const parsed = JSON.parse(raw);
      setCurrentUser(parsed);
      if (parsed.role === 'admin') {
        loadData();
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, [loadData]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q && !(u.email || '').toLowerCase().includes(q) && !(u.role || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [users, searchTerm, roleFilter]);

  const roleCounts = useMemo(
    () =>
      users.reduce(
        (acc, u) => {
          acc.total += 1;
          acc[u.role] = (acc[u.role] || 0) + 1;
          return acc;
        },
        { total: 0, admin: 0, manager: 0, staff: 0, guest: 0 },
      ),
    [users],
  );

  const openCreateModal = useCallback(() => {
    setEditingUser(null);
    setUserForm({ email: '', password: '', role: 'staff' });
    setShowUserModal(true);
  }, []);

  const openEditModal = useCallback((user) => {
    setEditingUser(user);
    setUserForm({ email: user.email || '', password: '', role: user.role || 'staff' });
    setShowUserModal(true);
  }, []);

  const closeUserModal = useCallback(() => {
    setShowUserModal(false);
    setEditingUser(null);
  }, []);

  const handleSaveUser = useCallback(
    async (e) => {
      e.preventDefault();
      setSavingUser(true);
      try {
        const email = userForm.email.trim().toLowerCase();
        const normalizedEmail = email.includes('@') ? email : `${email}@gmail.com`;

        if (editingUser) {
          const payload = { email: normalizedEmail, role: userForm.role };
          if (userForm.password.trim()) {
            payload.password = userForm.password;
          }
          const res = await axios.patch(`/api/users/${editingUser.id}`, payload);
          const updated = res.data.doc;
          setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
          showToast('success', `Updated ${updated.email}`);
        } else {
          if (!userForm.password.trim()) {
            showToast('error', 'Password is required for a new user.');
            setSavingUser(false);
            return;
          }
          const res = await axios.post('/api/users', {
            email: normalizedEmail,
            password: userForm.password,
            role: userForm.role,
          });
          setUsers((prev) => [res.data.doc, ...prev]);
          showToast('success', `Created account for ${res.data.doc.email}`);
        }
        closeUserModal();
      } catch (err) {
        showToast('error', err.response?.data?.error || 'Failed to save user.');
      } finally {
        setSavingUser(false);
      }
    },
    [editingUser, userForm, showToast, closeUserModal],
  );

  const handleDeleteUser = useCallback(async () => {
    if (!userToDelete) return;
    setDeletingUser(true);
    try {
      await axios.delete(`/api/users/${userToDelete.id}`);
      const deletedId = userToDelete.id;
      setUsers((prev) => prev.filter((u) => u.id !== deletedId));
      setUserToDelete(null);
      showToast('success', 'User account deleted.');
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete user.');
    } finally {
      setDeletingUser(false);
    }
  }, [userToDelete, showToast]);

  const togglePermission = useCallback(
    (colKey, action) => {
      if (selectedRole === 'admin') return;
      setPermissions((prev) => {
        const roleSet = prev[selectedRole] || {};
        const colPerms = roleSet[colKey] || { read: false, create: false, update: false, delete: false };
        const nextVal = !colPerms[action];
        const nextColPerms = { ...colPerms, [action]: nextVal };
        // If create/update/delete is enabled, auto-enable read; if read is disabled, disable others
        if (action !== 'read' && nextVal) {
          nextColPerms.read = true;
        }
        if (action === 'read' && !nextVal) {
          nextColPerms.create = false;
          nextColPerms.update = false;
          nextColPerms.delete = false;
        }
        return {
          ...prev,
          [selectedRole]: {
            ...roleSet,
            [colKey]: nextColPerms,
          },
        };
      });
    },
    [selectedRole],
  );

  const handleSavePermissions = useCallback(async () => {
    if (selectedRole === 'admin') return;
    setSavingPerms(true);
    try {
      const res = await axios.patch('/api/permissions', {
        role: selectedRole,
        permissions: permissions[selectedRole],
      });
      setPermissions((prev) => ({ ...prev, [selectedRole]: res.data.permissions }));
      showToast('success', `Saved permissions for ${selectedRole.toUpperCase()}.`);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to save permissions.');
    } finally {
      setSavingPerms(false);
    }
  }, [selectedRole, permissions, showToast]);

  if (loading) {
    return <AppLoader label="Loading access control..." />;
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="ui-page page-enter">
        <div className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center max-w-lg mx-auto">
          <FaLock className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-red-800 m-0">Admin Access Required</h2>
          <p className="text-sm text-red-600 mt-1.5 mb-0">
            Only administrators can manage user accounts and role permissions.
          </p>
        </div>
      </div>
    );
  }

  const activePerms = permissions[selectedRole] || {};

  return (
    <div className="ui-page page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-900 text-amber-400 shadow-sm">
              <FaUserShield className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
                Access Control
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0 truncate">
                Users, roles &amp; permissions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition"
          >
            <FaUserPlus className="text-amber-400 w-3.5 h-3.5" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Create User</span>
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`mb-3.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Role Summary Cards (single compact 5-col bar on mobile!) */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-3 mb-4">
        {[
          { label: 'Total', full: 'Total Users', value: roleCounts.total, color: 'text-slate-900' },
          { label: 'Admin', full: 'Admins', value: roleCounts.admin, color: 'text-amber-600' },
          { label: 'Mgr', full: 'Managers', value: roleCounts.manager, color: 'text-indigo-600' },
          { label: 'Staff', full: 'Staff', value: roleCounts.staff, color: 'text-emerald-600' },
          { label: 'Guest', full: 'Guests', value: roleCounts.guest, color: 'text-slate-600' },
        ].map((stat) => (
          <div key={stat.label} className="ui-stat-card py-2 px-1.5 sm:py-3 sm:px-4 text-center sm:text-left">
            <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-wide text-slate-400 m-0 truncate">
              <span className="sm:hidden">{stat.label}</span>
              <span className="hidden sm:inline">{stat.full}</span>
            </p>
            <p className={`text-base sm:text-2xl font-extrabold mt-0.5 mb-0 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 sm:inline-flex rounded-xl sm:rounded-2xl bg-slate-200/70 p-1 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition ${
            activeTab === 'users'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaUsers className="w-3.5 h-3.5" /> Users
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('permissions')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition ${
            activeTab === 'permissions'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaShieldAlt className="w-3.5 h-3.5" /> Permissions
        </button>
      </div>

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5">
            <div className="ui-search w-full sm:w-80">
              <FaSearch className="text-slate-400 shrink-0 text-xs" />
              <input
                type="text"
                placeholder="Search by email or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {['all', ...ROLE_OPTIONS].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold capitalize transition ${
                    roleFilter === r
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile User Cards */}
          <div className="md:hidden space-y-2.5">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const initial = (user.email?.[0] || 'U').toUpperCase();
                return (
                  <div key={user.id} className="ui-card p-3 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-amber-400">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 m-0 truncate">
                          {user.email}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className={`ui-pill border capitalize ${ROLE_BADGES[user.role] || ROLE_BADGES.guest}`}>
                            {user.role}
                          </span>
                          {isSelf && (
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                              You
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700"
                        title="Edit"
                      >
                        <FaEdit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setUserToDelete(user)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 disabled:opacity-35"
                        title="Delete"
                      >
                        <FaTrash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="ui-card py-10 text-center text-xs text-slate-400">
                No users match your filter.
              </div>
            )}
          </div>

          {/* Desktop User Table */}
          <div className="hidden md:block ui-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3.5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Created</th>
                    <th className="px-4 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                      const isSelf = user.id === currentUser?.id;
                      const initial = (user.email?.[0] || 'U').toUpperCase();
                      return (
                        <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-amber-400">
                                {initial}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900 m-0">
                                  {user.email}
                                  {isSelf && (
                                    <span className="ml-2 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                      You
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`ui-pill border capitalize ${ROLE_BADGES[user.role] || ROLE_BADGES.guest}`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="text-slate-700 font-medium">{formatDate(user.createdAt)}</span>
                            <span className="block text-xs text-slate-400">{formatTime(user.createdAt)}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(user)}
                                title="Edit role / reset password"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white transition"
                              >
                                <FaEdit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => setUserToDelete(user)}
                                title={isSelf ? 'Cannot delete your own account' : 'Delete user'}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition disabled:opacity-35 disabled:cursor-not-allowed"
                              >
                                <FaTrash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center text-slate-400">
                        No users match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: ROLE PERMISSIONS */}
      {activeTab === 'permissions' && (
        <div className="ui-card overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 sm:p-5 border-b border-slate-100">
            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2">
              {EDITABLE_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRole(r)}
                  className={`rounded-xl px-3 py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition ${
                    selectedRole === r
                      ? 'bg-slate-900 text-amber-400 shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
              <span className="hidden sm:inline-flex ml-2 text-xs text-slate-400 items-center gap-1">
                <FaLock className="text-[10px]" /> Admin always has full access
              </span>
            </div>

            <button
              type="button"
              onClick={handleSavePermissions}
              disabled={savingPerms}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              <FaSave />
              {savingPerms ? 'Saving...' : `Save ${selectedRole} Rules`}
            </button>
          </div>

          {/* Mobile Permissions Card List */}
          <div className="md:hidden divide-y divide-slate-100">
            {collections.map((col) => {
              const colPerms = activePerms[col.key] || {
                read: false,
                create: false,
                update: false,
                delete: false,
              };
              return (
                <div key={col.key} className="p-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-xs font-bold text-slate-900 m-0">{col.label}</p>
                    <span className="text-[10px] text-slate-400 font-mono">/api/{col.key}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ACTIONS.map((act) => (
                      <label
                        key={act}
                        className={`flex flex-col items-center justify-center gap-1 rounded-lg border py-1.5 px-1 text-[10px] font-semibold capitalize cursor-pointer transition ${
                          colPerms[act]
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(colPerms[act])}
                          onChange={() => togglePermission(col.key, act)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        {act}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Permissions Matrix */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Module / Collection</th>
                  {ACTIONS.map((act) => (
                    <th key={act} className="px-4 py-3.5 text-center">
                      {act}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {collections.map((col) => {
                  const colPerms = activePerms[col.key] || {
                    read: false,
                    create: false,
                    update: false,
                    delete: false,
                  };
                  return (
                    <tr key={col.key} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900 m-0">{col.label}</p>
                        <p className="text-xs text-slate-400 font-mono m-0">/api/{col.key}</p>
                      </td>
                      {ACTIONS.map((act) => (
                        <td key={act} className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(colPerms[act])}
                            onChange={() => togglePermission(col.key, act)}
                            className="h-4.5 w-4.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            style={{ width: 18, height: 18 }}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
            Changes take effect immediately across all API endpoints. Enabling Create/Update/Delete automatically enables Read.
          </div>
        </div>
      )}

      {/* CREATE / EDIT USER MODAL */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 page-enter">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
                {editingUser ? <FaEdit className="text-amber-500" /> : <FaUserPlus className="text-indigo-600" />}
                {editingUser ? 'Edit User Account' : 'Create User Account'}
              </h3>
              <button
                type="button"
                onClick={closeUserModal}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email / Username
                </label>
                <input
                  type="text"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g. manager@gmail.com or manager"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <FaKey className="text-[10px]" />
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={userForm.password}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder={editingUser ? '•••••••• (optional)' : 'Enter strong password'}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Role
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 capitalize"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeUserModal}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
                >
                  {savingUser ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE USER MODAL */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm p-6 page-enter">
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete User Account</h3>
            <p className="text-sm text-slate-600 mb-4">
              Permanently remove <strong>{userToDelete.email}</strong> ({userToDelete.role})? They will no longer be able to sign in.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={deletingUser}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deletingUser}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition"
              >
                {deletingUser ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessControlPage;
