'use client';
import React from 'react';
import Form from './EditForm';
import { useEditExpense } from '../context/EditExpenseContext';

const EditExpenseComponent = () => {
  const {
    expense,
    initialBalance,
    setInitialBalance,
    description,
    setDescription,
    expenseItems,
    setExpenseItems,
    loading,
    saving,
    error,
    userRole,
    account,
    setAccount,
  } = useEditExpense();

  if (loading && userRole === 'admin') {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <div className="animate-spin border-4 border-blue-500 border-t-transparent rounded-full w-12 h-12 mb-4"></div>
        <p className="text-gray-700 text-lg">Loading expense data...</p>
      </div>
    );
  }

  if (userRole !== 'admin') return null;

  return (
    <div className="pt-16 px-4 md:px-16">
      <div className="max-w-6xl mx-auto py-4">
        <h2 className="text-center text-2xl md:text-4xl font-bold mb-4">Edit Expense</h2>
        {error && <div className="mb-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}
        <Form
          expense={expense}
          account={account}
          initialBalance={initialBalance}
          description={description}
          expenseItems={expenseItems}
          loading={loading}
          saving={saving}
          error={error}
          userRole={userRole}
          setInitialBalance={setInitialBalance}
          setDescription={setDescription}
          setExpenseItems={setExpenseItems}
          setAccount={setAccount}
        />
      </div>
    </div>
  );
};

export default EditExpenseComponent;
