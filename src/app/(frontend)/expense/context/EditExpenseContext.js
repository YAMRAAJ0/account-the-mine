'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const EditExpenseContext = createContext();

export const EditExpenseProvider = ({ children, expenseId }) => {
  const router = useRouter();
  const [expense, setExpense] = useState(null);
  const [initialBalance, setInitialBalance] = useState('');
  const [description, setDescription] = useState('');
  const [expenseItems, setExpenseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [account, setAccount] = useState('N/A');

  // Role-based access check
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const userData = localStorage.getItem('user');


    try {
      const parsedUser = JSON.parse(userData);
      setUserRole(parsedUser.role);
      if (parsedUser.role !== 'admin') {
       
      } else {
        fetchExpense();
      }
    } catch (e) {
      console.error('Error parsing user:', e);
      
    }
  }, [router]);

  // Fetch expense
  const fetchExpense = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/expense/${expenseId}`);
      if (!res.ok) throw new Error('Failed to fetch expense');
      const data = await res.json();
      setExpense(data);
      setInitialBalance(data.initialBalanceAmount || '');
      setDescription(data.description || '');
      setExpenseItems(data.addExpenseItems || []);
      setAccount(data.accountTransactions?.account || 'N/A');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load expense.');
    } finally {
      setLoading(false);
    }
  };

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
    userRole,
    account,
    setAccount,
  };

  return <EditExpenseContext.Provider value={value}>{children}</EditExpenseContext.Provider>;
};

export const useEditExpense = () => {
  const context = useContext(EditExpenseContext);
  if (!context) throw new Error('useEditExpense must be used within EditExpenseProvider');
  return context;
};
