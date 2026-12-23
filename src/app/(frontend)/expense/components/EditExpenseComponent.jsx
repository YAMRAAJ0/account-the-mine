'use client';
import React from 'react';
import Form from './EditForm';
import AppLoader from '../../components/AppLoader';
import { useEditExpense } from '../context/EditExpenseContext';

const EditExpenseComponent = () => {
  const {
    expense,
    initialBalance,
    setInitialBalance,
    description,
    setDescription,
    expenseItems,
    loading,
    saving,
    error,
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
  } = useEditExpense();

  if (loading) {
    return <AppLoader label="Loading expense data..." />;
  }

  if (userRole !== 'admin') return null;

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0">Edit Expense</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">
            {expense?.nameOfExpense || 'Update expense details and items'}
          </p>
        </div>
        {error && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs sm:text-sm font-medium text-rose-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs sm:text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}
        <Form
          expense={expense}
          account={account}
          initialBalance={initialBalance}
          description={description}
          expenseItems={expenseItems}
          saving={saving}
          setInitialBalance={setInitialBalance}
          setDescription={setDescription}
          setAccount={setAccount}
          addExpense={addExpense}
          updateExpense={updateExpense}
          removeExpenseItem={removeExpenseItem}
          removeSubExpense={removeSubExpense}
          removeAddExpense={removeAddExpense}
          saveChanges={saveChanges}
        />
      </div>
    </div>
  );
};

export default EditExpenseComponent;
