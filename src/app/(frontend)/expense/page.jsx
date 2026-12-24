'use client';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboard } from '@fortawesome/free-solid-svg-icons';
import ExpenseDetails from './components/ExpenseDetails';
import Header from './components/Header';
import { renderPagination } from './components/RenderPagination';
import AppLoader from '../components/AppLoader';
import Delete from './components/Delete';
import Table from './components/Table';
import Account from './components/account';
import Checked from './components/checked';
import { useExpense } from './context/ExpenseContext';
import axios from 'axios';

const ViewExpense = () => {
  const router = useRouter();
  const {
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
    setError,
  } = useExpense();

  const [showModal, setShowModal] = useState(false);
  const [showCheckedModal, setShowCheckedModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSearch = useCallback(
    (e) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    },
    [setSearchTerm],
  );

  const handleView = useCallback((expense) => {
    const total = expense.addExpenseItems?.reduce((sum, i) => sum + (Number(i.amount) || 0), 0) || 0;
    const remaining = (Number(expense.initialBalanceAmount) || 0) - total;
    setSelectedExpense({ ...expense, totalExpense: total, remainingAmount: remaining });
    setShowModal(true);
  }, []);

  const handleCheckedChange = useCallback(
    (expense) => {
      setCheckedExpenses((prev) => {
        const exists = prev.find((e) => e.id === expense.id);
        if (exists) return prev.filter((e) => e.id !== expense.id);
        const total = expense.addExpenseItems?.reduce((sum, i) => sum + (Number(i.amount) || 0), 0) || 0;
        const remaining = (Number(expense.initialBalanceAmount) || 0) - total;
        return [...prev, { ...expense, totalExpense: total, remainingAmount: remaining }];
      });
    },
    [setCheckedExpenses],
  );

  const handleDelete = useCallback(async () => {
    if (!transactionToDelete) return;
    try {
      const res = await axios.delete(`/api/expense/${transactionToDelete.id}`);
      if (res.status === 200) {
        const deletedId = transactionToDelete.id;
        setAllExpenses((prev) => prev.filter((exp) => exp.id !== deletedId));
        setShowDeleteModal(false);
        setTransactionToDelete(null);
      }
    } catch {
      setError('Failed to delete transaction.');
    }
  }, [transactionToDelete, setAllExpenses, setError]);

  const confirmDelete = useCallback((exp) => {
    setTransactionToDelete(exp);
    setShowDeleteModal(true);
  }, []);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteModal(false);
    setTransactionToDelete(null);
  }, []);

  const handleAccountClick = useCallback(
    (type) => {
      setSelectedAccount(type);
      setCurrentPage(1);
    },
    [setSelectedAccount],
  );

  const clearAccountFilter = useCallback(() => {
    setSelectedAccount(null);
    setCurrentPage(1);
  }, [setSelectedAccount]);

  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExpenses.slice(start, start + itemsPerPage);
  }, [filteredExpenses, currentPage, itemsPerPage]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredExpenses.length / itemsPerPage)),
    [filteredExpenses.length, itemsPerPage],
  );

  if (loading || userRole === null) return <AppLoader label="Loading expenses..." />;

  if (userRole !== 'admin') {
    return (
      <div className="text-center mt-10 p-4 bg-red-100 text-red-700 rounded-lg max-w-lg mx-auto">
        <FontAwesomeIcon icon={faClipboard} className="mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="ui-page page-enter">
      <Account expense={allExpenses} onAccountClick={handleAccountClick} />
      <Header
        router={router}
        checkedExpenses={checkedExpenses}
        setShowCheckedModal={setShowCheckedModal}
        searchTerm={searchTerm}
        handleSearch={handleSearch}
        clearAccountFilter={clearAccountFilter}
        selectedAccount={selectedAccount}
      />

      {error && (
        <div className="text-center my-4 p-3 bg-red-100 text-red-600 rounded-md">
          {error}
        </div>
      )}

      <div className="ui-card overflow-hidden mt-4">
        <Table
          currentItems={currentItems}
          router={router}
          confirmDelete={confirmDelete}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          searchTerm={searchTerm}
          handleView={handleView}
          handleDelete={handleDelete}
          handleCheckedChange={handleCheckedChange}
        />
      </div>

      <div className="mt-6">{renderPagination({ currentPage, totalPages, setCurrentPage })}</div>

      <Checked
        showCheckedModal={showCheckedModal}
        setShowCheckedModal={setShowCheckedModal}
        checkedExpenses={checkedExpenses}
        setCheckedExpenses={setCheckedExpenses}
      />

      <ExpenseDetails
        showModal={showModal}
        setShowModal={setShowModal}
        selectedExpense={selectedExpense}
        setCheckedExpenses={setCheckedExpenses}
      />

      <Delete
        transaction={transactionToDelete}
        showDeleteModal={showDeleteModal}
        handleCancelDelete={handleCancelDelete}
        handleDelete={handleDelete}
      />
    </div>
  );
};

export default ViewExpense;
