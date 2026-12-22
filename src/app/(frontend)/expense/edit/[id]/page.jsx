"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { EditExpenseProvider } from '../../context/EditExpenseContext';
import EditExpenseComponent from '../../components/EditExpenseComponent';

const EditExpensePage = () => {
  const params = useParams();
  const id = params.id;

  return (
    <EditExpenseProvider expenseId={id}>
      <EditExpenseComponent />
    </EditExpenseProvider>
  );
};

export default EditExpensePage;
