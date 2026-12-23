

'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Alert } from 'react-bootstrap';
import { FaExclamationTriangle } from 'react-icons/fa';
import Form from '../components/Form';
import AppLoader from '../../components/AppLoader';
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
    accountTransactions: {
      account: '',
    },
  });

  const [expenseItems, setExpenseItems] = useState([{
    id: Date.now().toString(),
    amount: '',
    description: '',
    date:'',
    subexpense: []
  }]);

  // Function to add new expense item at any level
  const addExpense = (level, parentId, subId) => {
    if (level === 'main') {
      setExpenseItems(prev => [...prev, {
        id: Date.now().toString(),
        amount: '',
        description: '',
        date:'',
        subexpense: []
      }]);
    } else if (level === 'sub') {
      setExpenseItems(prev => prev.map(item => 
        item.id === parentId 
          ? {
              ...item,
              subexpense: [...(item.subexpense || []), {
                id: Date.now().toString(),
                amount: '',
                description: '',
                date:'',
                addExpense: []
              }]
            }
          : item
      ));
    } else if (level === 'add') {
      setExpenseItems(prev => prev.map(item => 
        item.id === parentId 
          ? {
              ...item,
              subexpense: item.subexpense.map(sub => 
                sub.id === subId
                  ? {
                      ...sub,
                      addExpense: [...(sub.addExpense || []), {
                        id: Date.now().toString(),
                        amount: '',
                        description: '',
                        date:''
                      }]
                    }
                  : sub
              )
            }
          : item
      ));
    }
  };

  // Function to update expense item
  const updateExpense = (level, parentId, subId, addId, field, value) => {
    if (level === 'main') {
      setExpenseItems(prev => prev.map(item => 
        item.id === parentId 
          ? {
              ...item,
              [field]: value
            }
          : item
      ));
    } else if (level === 'sub') {
      setExpenseItems(prev => prev.map(item => 
        item.id === parentId 
          ? {
              ...item,
              subexpense: [...(item.subexpense || [])].map(sub => 
                sub.id === subId
                  ? {
                      ...sub,
                      [field]: value
                    }
                  : sub
              )
            }
          : item
      ));
    } else if (level === 'add') {
      setExpenseItems(prev => prev.map(item => 
        item.id === parentId 
          ? {
              ...item,
              subexpense: [...(item.subexpense || [])].map(sub => 
                sub.id === subId
                  ? {
                      ...sub,
                      addExpense: [...(sub.addExpense || [])].map(add => 
                        add.id === addId
                          ? {
                              ...add,
                              [field]: value
                            }
                          : add
                      )
                    }
                  : sub
              )
            }
          : item
      ));
    }
  };



  // Function to remove subexpense item
  const removeSubExpense = (parentId, subIndex) => {
    setExpenseItems(prev => prev.map(item => 
      item.id === parentId 
        ? {
            ...item,
            subexpense: [...(item.subexpense || [])].filter((_, i) => i !== subIndex)
          }
        : item
    ));
  };

  // Function to remove add expense item
  const removeAddExpense = (parentId, subId, addIndex) => {
    setExpenseItems(prev => prev.map(item => 
      item.id === parentId 
        ? {
            ...item,
            subexpense: [...(item.subexpense || [])].map(sub => 
              sub.id === subId
                ? {
                    ...sub,
                    addExpense: [...(sub.addExpense || [])].filter((_, i) => i !== addIndex)
                  }
                : sub
            )
          }
        : item
    ));
  };

  // Authorization check
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const userData = localStorage.getItem('user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUserRole(parsedUser.role);
          if (parsedUser.role !== 'admin') {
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
        console.error("Failed to parse user data:", e);
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    }
  }, [router]);



  // Calculate totals
  const totalExpense = expenseItems.reduce((sum, item) => {
    const subTotal = (item.subexpense || []).reduce((subSum, sub) => {
      const addTotal = (sub.addExpense || []).reduce((addSum, add) => addSum + (parseFloat(add.amount) || 0), 0);
      return subSum + (parseFloat(sub.amount) || 0) + addTotal;
    }, 0);
    return sum + (parseFloat(item.amount) || 0) + subTotal;
  }, 0);

  // Reset form
  const handleReset = () => {
    setForm({
      name: '',
      initialBalance: '',
      description: '',
      accountTransactions: {
        account: '',
      },
    });
    setExpenseItems([{
      id: Date.now().toString(),
      amount: '',
      description: '',
      date: '',
      subexpense: [],
    }]);
    setError('');
    setSuccess('');
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!form.name || !form.initialBalance || !form.description) {
      setError('Please fill all required fields');
      setIsSubmitting(false);
      return;
    }

    // Validate amounts
    const mainAmount = parseFloat(form.initialBalance);
    
    // Check if total main expenses exceed initial balance
    const totalMainExpenses = expenseItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    if (totalMainExpenses > mainAmount) {
      setError('Total main expenses cannot exceed initial balance');
      setIsSubmitting(false);
      return;
    }

    // Validate sub and additional expenses
    for (const item of expenseItems) {
      const mainAmount = parseFloat(item.amount);
      
      // Check sub expenses
      const totalSubExpenses = item.subexpense.reduce((sum, sub) => sum + (parseFloat(sub.amount) || 0), 0);
      if (totalSubExpenses > mainAmount) {
        setError('Total sub expenses cannot exceed main expense amount');
        setIsSubmitting(false);
        return;
      }

      // Check additional expenses for each sub expense
      for (const sub of item.subexpense) {
        const subAmount = parseFloat(sub.amount);
        const totalAddExpenses = sub.addExpense.reduce((sum, add) => sum + (parseFloat(add.amount) || 0), 0);
        if (totalAddExpenses > subAmount) {
          setError('Total additional expenses cannot exceed sub expense amount');
          setIsSubmitting(false);
          return;
        }
      }
    }

    try {
      const payload = {
        nameOfExpense: form.name,
        initialBalanceAmount: parseFloat(form.initialBalance),
        description: form.description,
        accountTransactions: {
          account: form.accountTransactions.account,
        },
        addExpenseItems: expenseItems.map(item => ({
          amount: parseFloat(item.amount) || 0,
          description: item.description,
          date:item.date,
          subexpense: item.subexpense.map(sub => ({
            amount: parseFloat(sub.amount) || 0,
            description: sub.description,
            date:sub.date,
            addExpense: sub.addExpense.map(add => ({
              amount: parseFloat(add.amount) || 0,
              description: add.description,
              date:add.date
            }))
          }))
        })),
        expenseCreatedAt: new Date().toISOString(),
        expenseUpdatedAt: new Date().toISOString(),
      };

      const res = await fetch('/api/expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to save expense');
      }

      setSuccess('Expense saved successfully!');
      setTimeout(() => {
        handleReset();
        router.push('/expense');
      }, 1000);
    } catch (err) {
      console.error("Error saving expense:", err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (loading || userRole === null) {
    return <AppLoader label="Verifying access..." />;
  }

  // Unauthorized access
  if (userRole !== 'admin') {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger" className="fw-semibold">
          <FaExclamationTriangle className="me-2" />
          You don't have permission to access this page
        </Alert>
      </Container>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0">Add Expense</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Record funds, main items, and sub-expenses</p>
        </div>
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-3 text-xs sm:text-sm py-2">
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess('')} className="mb-3 text-xs sm:text-sm py-2">
            {success}
          </Alert>
        )}
        <Form
          form={form}
          totalExpense={totalExpense}
          removeAddExpense={removeAddExpense}
          removeSubExpense={removeSubExpense}
          addExpense={addExpense}
          setForm={setForm}
          updateExpense={updateExpense}
          isSubmitting={isSubmitting}
          expenseItems={expenseItems}
          setExpenseItems={setExpenseItems}
          handleSubmit={handleSubmit}
        />
      </div>
    </div>
  );
};

export default AddExpense;
