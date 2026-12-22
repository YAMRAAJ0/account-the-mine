'use client';
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';
import axios from 'axios';

const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState(null);
  const [allExpenses, setAllExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [checkedExpenses, setCheckedExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const hasFetchedRef = useRef(false);

  const itemsPerPage = 10;

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) throw new Error('No user data found.');
      const parsedUser = JSON.parse(userData);
      setUserRole(parsedUser.role);
    } catch {
      setError('Error with user data. Redirecting...');
    }
  }, []);

  const refreshExpenses = useCallback(async (force = false) => {
    if (userRole !== 'admin') return;
    if (!force && hasFetchedRef.current) return;
    try {
      setLoading(true);
      setError('');
      const res = await axios.get('/api/expense?limit=100');
      hasFetchedRef.current = true;
      setAllExpenses(res.data.docs || []);
    } catch {
      setError('Error fetching expenses. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userRole]);

  // Only fetch expenses when actually visiting an /expense route (avoids hitting the DB on every page!)
  useEffect(() => {
    if (userRole === 'admin' && pathname?.startsWith('/expense') && !hasFetchedRef.current) {
      refreshExpenses();
    }
  }, [userRole, pathname, refreshExpenses]);

  const filteredExpenses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query && !selectedAccount) return allExpenses;

    return allExpenses.filter((exp) => {
      if (query && !(exp.nameOfExpense || '').toLowerCase().includes(query)) {
        return false;
      }
      if (selectedAccount && exp.accountTransactions?.account !== selectedAccount) {
        return false;
      }
      return true;
    });
  }, [searchTerm, selectedAccount, allExpenses]);

  const setFilteredExpenses = useCallback((updater) => {
    if (typeof updater === 'function') {
      setAllExpenses((prev) => updater(prev));
    } else if (Array.isArray(updater)) {
      setAllExpenses(updater);
    }
  }, []);

  const value = useMemo(
    () => ({
      userRole,
      allExpenses,
      filteredExpenses,
      searchTerm,
      setSearchTerm,
      selectedAccount,
      setSelectedAccount,
      checkedExpenses,
      setCheckedExpenses,
      loading,
      error,
      itemsPerPage,
      setAllExpenses,
      setFilteredExpenses,
      setError,
      refreshExpenses,
    }),
    [
      userRole,
      allExpenses,
      filteredExpenses,
      searchTerm,
      selectedAccount,
      checkedExpenses,
      loading,
      error,
      setFilteredExpenses,
      refreshExpenses,
    ],
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

export const useExpense = () => useContext(ExpenseContext);
