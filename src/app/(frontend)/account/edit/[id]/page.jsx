'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Container, Button, Alert } from 'react-bootstrap';
import { FaSave, FaArrowLeft } from 'react-icons/fa';
import UseAmount from '../../components/EdituseAmount';
import AppLoader from '../../../components/AppLoader';

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const normalizeItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    ...item,
    id: item.id || makeId(),
    subexpense: Array.isArray(item.subexpense)
      ? item.subexpense.map((sub) => ({
          ...sub,
          id: sub.id || makeId(),
          addExpense: Array.isArray(sub.addExpense)
            ? sub.addExpense.map((add) => ({
                ...add,
                id: add.id || makeId(),
              }))
            : [],
        }))
      : [],
  }));
};

const EditExpense = () => {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [expense, setExpense] = useState(null);
  const [initialBalance, setInitialBalance] = useState('');
  const [description, setDescription] = useState('');
  const [expenseItems, setExpenseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const fetchExpense = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/account/${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error('Account record not found.');
        if (res.status === 403) throw new Error('You are not authorized to view this account.');
        throw new Error(`Failed to load account: ${res.statusText}`);
      }
      const data = await res.json();
      setDescription(data.description || '');
      setExpense(data);
      setInitialBalance(data.initialBalanceAmount !== undefined ? data.initialBalanceAmount : '');
      setExpenseItems(normalizeItems(data.addExpenseItems));
    } catch (err) {
      console.error('Failed to load expense:', err);
      setError(err.message || 'Failed to load account data.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/api/logout');
      return;
    }
    try {
      const parsedUser = JSON.parse(userData);
      const role = parsedUser.role;
      setUserRole(role);

      if (role !== 'admin' && role !== 'manager') {
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      } else {
        fetchExpense();
      }
    } catch (e) {
      console.error('Failed to parse user data or check role:', e);
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, [router, fetchExpense]);

  const updateExpense = useCallback((level, parentId, subId, addId, field, value) => {
    if (level === 'main' && field === 'items' && Array.isArray(value)) {
      setExpenseItems(value);
      return;
    }

    if (level === 'main') {
      setExpenseItems((prev) =>
        prev.map((item) => (item.id === parentId ? { ...item, [field]: value } : item)),
      );
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId ? { ...sub, [field]: value } : sub,
                ),
              }
            : item,
        ),
      );
    } else if (level === 'add') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId
                    ? {
                        ...sub,
                        addExpense: (sub.addExpense || []).map((add) =>
                          add.id === addId ? { ...add, [field]: value } : add,
                        ),
                      }
                    : sub,
                ),
              }
            : item,
        ),
      );
    }
  }, []);

  const removeSubExpense = useCallback((parentId, subIndex) => {
    setExpenseItems((prev) =>
      prev.map((item) =>
        item.id === parentId
          ? { ...item, subexpense: (item.subexpense || []).filter((_, i) => i !== subIndex) }
          : item,
      ),
    );
  }, []);

  const removeAddExpense = useCallback((parentId, subId, addIndex) => {
    setExpenseItems((prev) =>
      prev.map((item) =>
        item.id === parentId
          ? {
              ...item,
              subexpense: (item.subexpense || []).map((sub) =>
                sub.id === subId
                  ? { ...sub, addExpense: (sub.addExpense || []).filter((_, i) => i !== addIndex) }
                  : sub,
              ),
            }
          : item,
      ),
    );
  }, []);

  const addExpense = useCallback((level, parentId, subId) => {
    const newId = makeId();
    if (level === 'main') {
      setExpenseItems((prev) => [
        ...prev,
        { id: newId, amount: '', date: '', description: '', subexpense: [] },
      ]);
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: [
                  ...(item.subexpense || []),
                  { id: newId, amount: '', date: '', description: '', addExpense: [] },
                ],
              }
            : item,
        ),
      );
    } else if (level === 'add') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId
                    ? {
                        ...sub,
                        addExpense: [
                          ...(sub.addExpense || []),
                          { id: newId, amount: '', date: '', description: '' },
                        ],
                      }
                    : sub,
                ),
              }
            : item,
        ),
      );
    }
  }, []);

  const totalUsed = useMemo(
    () => expenseItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0),
    [expenseItems],
  );

  const remainingBalance = useMemo(
    () => (parseFloat(initialBalance) || 0) - totalUsed,
    [initialBalance, totalUsed],
  );

  const saveChanges = useCallback(async () => {
    setSaving(true);
    setError(null);

    const parsedInitial = parseFloat(initialBalance);
    if (Number.isNaN(parsedInitial) || parsedInitial < 0) {
      setError('Initial Balance must be a non-negative number.');
      setSaving(false);
      return;
    }

    const hasInvalidExpenseItem = expenseItems.some(
      (item) =>
        !(item.description || '').trim() ||
        Number.isNaN(parseFloat(item.amount)) ||
        parseFloat(item.amount) < 0,
    );

    if (hasInvalidExpenseItem) {
      setError('All expense items must have a description and a non-negative number for the amount.');
      setSaving(false);
      return;
    }

    const updatedExpense = {
      ...expense,
      initialBalanceAmount: parsedInitial,
      description: description.trim(),
      addExpenseItems: expenseItems.map((item) => ({
        id: item.id,
        description: (item.description || '').trim(),
        amount: parseFloat(item.amount),
        date: item.date,
        subexpense: (item.subexpense || []).map((sub) => ({
          id: sub.id,
          description: (sub.description || '').trim(),
          amount: parseFloat(sub.amount),
          date: sub.date,
          addExpense: (sub.addExpense || []).map((add) => ({
            id: add.id,
            description: (add.description || '').trim(),
            amount: parseFloat(add.amount),
            date: add.date,
          })),
        })),
      })),
      expenseUpdatedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`/api/account/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedExpense),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || errorData.error || 'Failed to save changes.');
      }

      router.push('/account');
    } catch (err) {
      console.error('Error saving:', err);
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [expense, initialBalance, description, expenseItems, id, router]);

  const handleCancel = useCallback(() => {
    router.push('/account');
  }, [router]);

  if (loading && (userRole === 'admin' || userRole === 'manager')) {
    return <AppLoader label="Loading cash management data..." />;
  }

  if (error && !expense) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <h4>Error:</h4>
          <p>{error}</p>
          <Button onClick={() => router.push('/')}>Go to Dashboard</Button>
        </Alert>
      </Container>
    );
  }

  if (userRole !== 'admin' && userRole !== 'manager') {
    return null;
  }

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0">Edit Cash Entry</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">
            {expense?.nameOfAccount || 'Update cash received and usage items'}
          </p>
        </div>

        {error && <Alert variant="danger" className="text-center text-xs sm:text-sm py-2 mb-3">{error}</Alert>}

        <form onSubmit={(e) => { e.preventDefault(); saveChanges(); }} className="space-y-3.5">
          {/* Basic Details Card */}
          <div className="ui-card p-3 sm:p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 m-0">
              Account Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Client Name</label>
                <input
                  type="text"
                  value={expense?.nameOfAccount || 'N/A'}
                  readOnly
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-600 bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Total Received (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <input
                type="text"
                placeholder="Enter description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* 3-Column Live Summary */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="ui-stat-card py-2 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Received</p>
              <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                ₹{(parseFloat(initialBalance) || 0).toFixed(2)}
              </p>
            </div>
            <div className="ui-stat-card py-2 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Used</p>
              <p className="text-xs sm:text-base font-extrabold text-rose-700 mt-0.5 mb-0 truncate">
                ₹{totalUsed.toFixed(2)}
              </p>
            </div>
            <div className="ui-stat-card py-2 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
              <p className="text-xs sm:text-base font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
                ₹{remainingBalance.toFixed(2)}
              </p>
            </div>
          </div>

          <UseAmount
            expenseItems={expenseItems}
            updateExpense={updateExpense}
            removeSubExpense={removeSubExpense}
            removeAddExpense={removeAddExpense}
            addExpense={addExpense}
          />

          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-500 hover:bg-slate-600 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              <FaArrowLeft className="w-3 h-3 shrink-0" /> Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              <FaSave className="w-3 h-3 shrink-0" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditExpense;
