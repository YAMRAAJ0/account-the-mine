'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboard } from '@fortawesome/free-solid-svg-icons';
import ExpenseDetails from './components/ExpenseDetails';
import Header from './components/Header';
import { renderPagination } from './components/RenderPagination';
import { Loading } from './components/Loading';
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
    setFilteredExpenses,
    setError
  } = useExpense();

  const [showModal, setShowModal] = useState(false);
  const [showCheckedModal, setShowCheckedModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSearch = (e) => setSearchTerm(e.target.value);

  const handleView = (expense) => {
    const total = expense.addExpenseItems?.reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
    const remaining = (expense.initialBalanceAmount || 0) - total;
    setSelectedExpense({ ...expense, totalExpense: total, remainingAmount: remaining });
    setShowModal(true);
  };

  const handleCheckedChange = (expense) => {
    setCheckedExpenses((prev) => {
      const exists = prev.find((e) => e.id === expense.id);
      if (exists) return prev.filter((e) => e.id !== expense.id);
      const total = expense.addExpenseItems?.reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
      const remaining = (expense.initialBalanceAmount || 0) - total;
      return [...prev, { ...expense, totalExpense: total, remainingAmount: remaining }];
    });
  };

  const handleDelete = async () => {
    try {
      const res = await axios.delete(`/api/expense/${transactionToDelete.id}`);
      if (res.status === 200) {
        setAllExpenses(prev => prev.filter(exp => exp.id !== transactionToDelete.id));
        setFilteredExpenses(prev => prev.filter(exp => exp.id !== transactionToDelete.id));
        setShowDeleteModal(false);
      }
    } catch {
      setError('Failed to delete transaction.');
    }
  };

  const confirmDelete = (exp) => {
    setTransactionToDelete(exp);
    setShowDeleteModal(true);
  };

  const currentItems = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

  if (loading || userRole === null) return <Loading />;

  if (userRole !== 'admin') {
    return (
      <div className="text-center mt-10 p-4 bg-red-100 text-red-700 rounded-lg max-w-lg mx-auto">
        <FontAwesomeIcon icon={faClipboard} className="mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="pt-16 px-4 max-w-7xl mx-auto">
      <Account expense={allExpenses} onAccountClick={(type) => setSelectedAccount(type)} />
      <Header
        router={router}
        checkedExpenses={checkedExpenses}
        setShowCheckedModal={setShowCheckedModal}
        searchTerm={searchTerm}
        handleSearch={handleSearch}
        clearAccountFilter={() => setSelectedAccount(null)}
        selectedAccount={selectedAccount}
      />

      {error && (
        <div className="text-center my-4 p-3 bg-red-100 text-red-600 rounded-md">
          {error}
        </div>
      )}

      <div className="overflow-x-auto bg-white shadow rounded-lg mt-4">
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
        handleCancelDelete={() => setShowDeleteModal(false)}
        handleDelete={handleDelete}
      />
    </div>
  );
};

export default ViewExpense;
