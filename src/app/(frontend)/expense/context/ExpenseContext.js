'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const [userRole, setUserRole] = useState(null);
  const [allExpenses, setAllExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [checkedExpenses, setCheckedExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const itemsPerPage = 10;

  // Auth check
  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) throw new Error('No user data found.');
      const parsedUser = JSON.parse(userData);
      setUserRole(parsedUser.role);

      if (parsedUser.role !== 'admin') {
        setError('You do not have permission. Redirecting...');
      }
    } catch {
      setError('Error with user data. Redirecting...');
    }
  }, []);

  // Fetch expenses
  useEffect(() => {
    if (userRole === 'admin') {
      const fetchExpenses = async () => {
        try {
          setLoading(true);
          const res = await axios.get('/api/expense?limit=10');
          const expenses = res.data.docs || [];
          setAllExpenses(expenses);
          setFilteredExpenses(expenses);
        } catch {
          setError('Error fetching expenses. Please try again.');
        } finally {
          setLoading(false);
        }
      };
      fetchExpenses();
    }
  }, [userRole]);

  // Filter logic
  useEffect(() => {
    let filtered = allExpenses;

    if (searchTerm) {
      filtered = filtered.filter((exp) =>
        exp.nameOfExpense.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedAccount) {
      filtered = filtered.filter(
        (exp) => exp.accountTransactions?.account === selectedAccount
      );
    }

    setFilteredExpenses(filtered);
  }, [searchTerm, selectedAccount, allExpenses]);

  const value = {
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
    setError
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

// Custom hook
export const useExpense = () => useContext(ExpenseContext);
