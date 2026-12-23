'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Alert } from 'react-bootstrap';
import { FaExclamationTriangle, FaSave, FaUndo } from 'react-icons/fa';
import UseAmount from '../components/useAmount';
import AppLoader from '../../components/AppLoader';

const createEmptyItem = () => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  amount: '',
  description: '',
  date: '',
  subexpense: [],
});

const AddExpense = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    initialBalance: '',
    description: '',
  });

  const [expenseItems, setExpenseItems] = useState(() => [createEmptyItem()]);

  const addExpense = useCallback((level, parentId, subId) => {
    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (level === 'main') {
      setExpenseItems((prev) => [
        ...prev,
        { id: newId, amount: '', description: '', date: '', subexpense: [] },
      ]);
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: [
                  ...(item.subexpense || []),
                  { id: newId, amount: '', description: '', date: '', addExpense: [] },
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
                          { id: newId, amount: '', description: '', date: '' },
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
          ? {
              ...item,
              subexpense: (item.subexpense || []).filter((_, i) => i !== subIndex),
            }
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
                  ? {
                      ...sub,
                      addExpense: (sub.addExpense || []).filter((_, i) => i !== addIndex),
                    }
                  : sub,
              ),
            }
          : item,
      ),
    );
  }, []);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUserRole(parsedUser.role);
        if (parsedUser.role !== 'admin' && parsedUser.role !== 'manager') {
          setTimeout(() => {
            localStorage.clear();
            window.location.href = '/api/logout';
          }, 1500);
        } else {
          setLoading(false);
        }
      } else {
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    } catch (e) {
      console.error('Failed to parse user data:', e);
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, [router]);

  const totalExpense = useMemo(
    () =>
      expenseItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0),
    [expenseItems],
  );

  const remainingBalance = useMemo(
    () => (parseFloat(form.initialBalance) || 0) - totalExpense,
    [form.initialBalance, totalExpense],
  );

  const handleFieldChange = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleReset = useCallback(() => {
    setForm({ name: '', initialBalance: '', description: '' });
    setExpenseItems([createEmptyItem()]);
    setError('');
    setSuccess('');
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      setError('');
      setSuccess('');

      if (!form.name || !form.initialBalance || !form.description) {
        setError('Please fill all required fields');
        setIsSubmitting(false);
        return;
      }

      const initialAmount = parseFloat(form.initialBalance);
      if (totalExpense > initialAmount) {
        setError('Total Main Amounts cannot exceed initial balance');
        setIsSubmitting(false);
        return;
      }

      for (const item of expenseItems) {
        const mainAmount = parseFloat(item.amount);
        const totalSubExpenses = (item.subexpense || []).reduce(
          (sum, sub) => sum + (parseFloat(sub.amount) || 0),
          0,
        );
        if (totalSubExpenses > mainAmount) {
          setError('Total Sub Amounts cannot exceed Main Amount amount');
          setIsSubmitting(false);
          return;
        }

        for (const sub of item.subexpense || []) {
          const subAmount = parseFloat(sub.amount);
          const totalAddExpenses = (sub.addExpense || []).reduce(
            (sum, add) => sum + (parseFloat(add.amount) || 0),
            0,
          );
          if (totalAddExpenses > subAmount) {
            setError('Total additional expenses cannot exceed Sub Amount amount');
            setIsSubmitting(false);
            return;
          }
        }
      }

      try {
        const payload = {
          nameOfAccount: form.name,
          initialBalanceAmount: initialAmount,
          description: form.description,
          addExpenseItems: expenseItems.map((item) => ({
            id: item.id,
            amount: parseFloat(item.amount) || 0,
            description: item.description,
            date: item.date,
            subexpense: (item.subexpense || []).map((sub) => ({
              id: sub.id,
              amount: parseFloat(sub.amount) || 0,
              description: sub.description,
              date: sub.date,
              addExpense: (sub.addExpense || []).map((add) => ({
                id: add.id,
                amount: parseFloat(add.amount) || 0,
                description: add.description,
                date: add.date,
              })),
            })),
          })),
          expenseCreatedAt: new Date().toISOString(),
          expenseUpdatedAt: new Date().toISOString(),
        };

        const res = await fetch('/api/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || errorData.error || 'Failed to Save Cash');
        }

        setSuccess('Expense saved successfully!');
        setTimeout(() => {
          handleReset();
          router.push('/account');
        }, 800);
      } catch (err) {
        console.error('Error saving expense:', err);
        setError(err.message || 'An unexpected error occurred');
      } finally {
        setIsSubmitting(false);
      }
    },
    [form, expenseItems, totalExpense, handleReset, router],
  );

  if (loading || userRole === null) {
    return <AppLoader label="Verifying access..." />;
  }

  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger" className="fw-semibold">
          <FaExclamationTriangle className="me-2" />
          You don&apos;t have permission to access this page
        </Alert>
      </Container>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0">Add Cash Entry</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Record cash received and usage breakdown</p>
        </div>

        {error && <Alert variant="danger" className="text-center text-xs sm:text-sm py-2 mb-3">{error}</Alert>}
        {success && <Alert variant="success" className="text-center text-xs sm:text-sm py-2 mb-3">{success}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Basic Details Card */}
          <div className="ui-card p-3 sm:p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 m-0">
              Account Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Client Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter client name"
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Total Received (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={form.initialBalance}
                  onChange={(e) => handleFieldChange('initialBalance', e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Description <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Purpose or description..."
                value={form.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          {/* 3-Column Live Summary */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="ui-stat-card py-2 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Received</p>
              <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                ₹{(parseFloat(form.initialBalance) || 0).toFixed(2)}
              </p>
            </div>
            <div className="ui-stat-card py-2 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Used</p>
              <p className="text-xs sm:text-base font-extrabold text-rose-700 mt-0.5 mb-0 truncate">
                ₹{totalExpense.toFixed(2)}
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
              onClick={handleReset}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-500 hover:bg-slate-600 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              <FaUndo className="w-3 h-3 shrink-0" /> Reset
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              <FaSave className="w-3 h-3 shrink-0" />
              {isSubmitting ? 'Saving...' : 'Save Cash'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExpense;
