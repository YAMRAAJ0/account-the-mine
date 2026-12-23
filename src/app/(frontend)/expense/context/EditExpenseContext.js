'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const EditExpenseContext = createContext();

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const normalizeItems = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id || makeId(),
    amount: item.amount ?? '',
    description: item.description || '',
    date: item.date || '',
    subexpense: (Array.isArray(item.subexpense) ? item.subexpense : []).map((sub) => ({
      id: sub.id || makeId(),
      amount: sub.amount ?? '',
      description: sub.description || '',
      date: sub.date || '',
      addExpense: (Array.isArray(sub.addExpense) ? sub.addExpense : []).map((add) => ({
        id: add.id || makeId(),
        amount: add.amount ?? '',
        description: add.description || '',
        date: add.date || '',
      })),
    })),
  }));

export const EditExpenseProvider = ({ children, expenseId }) => {
  const router = useRouter();
  const [expense, setExpense] = useState(null);
  const [initialBalance, setInitialBalance] = useState('');
  const [description, setDescription] = useState('');
  const [expenseItems, setExpenseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [account, setAccount] = useState('');

  const fetchExpense = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/expense/${expenseId}`);
      if (!res.ok) throw new Error('Failed to fetch expense');
      const data = await res.json();
      setExpense(data);
      setInitialBalance(data.initialBalanceAmount ?? '');
      setDescription(data.description || '');
      setExpenseItems(normalizeItems(data.addExpenseItems));
      setAccount(data.accountTransactions?.account || '');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load expense.');
    } finally {
      setLoading(false);
    }
  }, [expenseId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const userData = localStorage.getItem('user');
      if (!userData) {
        setLoading(false);
        return;
      }
      const parsedUser = JSON.parse(userData);
      setUserRole(parsedUser.role);
      if (parsedUser.role === 'admin') {
        fetchExpense();
      } else {
        setLoading(false);
      }
    } catch (e) {
      console.error('Error parsing user:', e);
      setLoading(false);
    }
  }, [router, fetchExpense]);

  const addExpense = useCallback((level, parentId, subId) => {
    if (level === 'main') {
      setExpenseItems((prev) => [
        ...prev,
        { id: makeId(), amount: '', description: '', date: '', subexpense: [] },
      ]);
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: [
                  ...(item.subexpense || []),
                  { id: makeId(), amount: '', description: '', date: '', addExpense: [] },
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
                          { id: makeId(), amount: '', description: '', date: '' },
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

  const removeExpenseItem = useCallback((index) => {
    setExpenseItems((prev) => prev.filter((_, i) => i !== index));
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

  const saveChanges = useCallback(async () => {
    setSaving(true);
    setError(null);
    setSuccess('');

    try {
      const payload = {
        initialBalanceAmount: parseFloat(initialBalance) || 0,
        description,
        accountTransactions: {
          ...(expense?.accountTransactions || {}),
          account,
        },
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
        expenseUpdatedAt: new Date().toISOString(),
      };

      const res = await fetch(`/api/expense/${expenseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to update expense');
      }

      setSuccess('Expense updated successfully!');
      setTimeout(() => router.push('/expense'), 900);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  }, [expenseId, expense, initialBalance, description, account, expenseItems, router]);

  const value = {
    expense,
    setExpense,
    initialBalance,
    setInitialBalance,
    description,
    setDescription,
    expenseItems,
    setExpenseItems,
    loading,
    saving,
    setSaving,
    error,
    setError,
    success,
    userRole,
    account,
    setAccount,
    addExpense,
    updateExpense,
    removeExpenseItem,
    removeSubExpense,
    removeAddExpense,
    saveChanges,
  };

  return <EditExpenseContext.Provider value={value}>{children}</EditExpenseContext.Provider>;
};

export const useEditExpense = () => {
  const context = useContext(EditExpenseContext);
  if (!context) throw new Error('useEditExpense must be used within EditExpenseProvider');
  return context;
};
