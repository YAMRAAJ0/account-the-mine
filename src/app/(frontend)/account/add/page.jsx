'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Form, Button, Row, Col, Alert, Spinner, InputGroup } from 'react-bootstrap';
import { FaPlus, FaExclamationTriangle, FaTrash, FaRupeeSign } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave as faSaveIcon } from '@fortawesome/free-solid-svg-icons';
import { FaAlignJustify } from 'react-icons/fa';
import { FaCalendarAlt } from 'react-icons/fa';
import UseAmount from '../components/useAmount';
import './style.css';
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
          if (parsedUser.role !== 'admin' && parsedUser.role !== 'manager') {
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
    });
    setExpenseItems([{ description: '', amount: '' }]);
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
    
    // Check if total Main Amounts exceed initial balance
    const totalMainExpenses = expenseItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    if (totalMainExpenses > mainAmount) {
      setError('Total Main Amounts cannot exceed initial balance');
      setIsSubmitting(false);
      return;
    }

    // Validate sub and additional expenses
    for (const item of expenseItems) {
      const mainAmount = parseFloat(item.amount);
      
      // Check Sub Amounts
      const totalSubExpenses = item.subexpense.reduce((sum, sub) => sum + (parseFloat(sub.amount) || 0), 0);
      if (totalSubExpenses > mainAmount) {
        setError('Total Sub Amounts cannot exceed Main Amount amount');
        setIsSubmitting(false);
        return;
      }

      // Check additional expenses for each Sub Amount
      for (const sub of item.subexpense) {
        const subAmount = parseFloat(sub.amount);
        const totalAddExpenses = sub.addExpense.reduce((sum, add) => sum + (parseFloat(add.amount) || 0), 0);
        if (totalAddExpenses > subAmount) {
          setError('Total additional expenses cannot exceed Sub Amount amount');
          setIsSubmitting(false);
          return;
        }
      }
    }

    try {
      const payload = {
        nameOfAccount: form.name,
        initialBalanceAmount: parseFloat(form.initialBalance),
        description: form.description,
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

      const res = await fetch('/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to Save Cash');
      }

      setSuccess('Expense saved successfully!');
      setTimeout(() => {
        handleReset();
        router.push('/account');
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
    return (
      <>
      
        <Container className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 fw-semibold">Verifying access...</p>
        </Container>
      </>
    );
  }

  // Unauthorized access
  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <>
        <Container className="py-5 text-center">
          <Alert variant="danger" className="fw-semibold">
            <FaExclamationTriangle className="me-2" />
            You don't have permission to access this page
          </Alert>
        </Container>
      </>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={10}>
            <div className="bg-white rounded shadow-sm p-4">
              <h3 className="mb-4 text-center text-primary fw-bold">
                {/* <FaRupeeSign className="me-2" /> */}
                Cash Management Entry
              </h3>
  
              {error && (
                <Alert variant="danger" className="text-center">
                  {error}
                </Alert>
              )}
  
              {success && (
                <Alert variant="success" className="text-center">
                  {success}
                </Alert>
              )}
  
              <Form onSubmit={handleSubmit}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group controlId="name">
                      <Form.Label className="fw-semibold">Client Name</Form.Label>
                      <InputGroup>
                        <InputGroup.Text><FaPlus /></InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Enter client name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
  
                  <Col md={6}>
                    <Form.Group controlId="initialBalance">
                      <Form.Label className="fw-semibold">Total Received Amount</Form.Label>
                      <InputGroup>
                        <InputGroup.Text><FaRupeeSign /></InputGroup.Text>
                        <Form.Control
                          type="number"
                          placeholder="Enter amount"
                          value={form.initialBalance}
                          onChange={(e) => setForm({ ...form, initialBalance: e.target.value })}
                          required
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>
  
                <Row className="mb-4">
                  <Col>
                    <Form.Group controlId="description">
                      <Form.Label className="fw-semibold">Description</Form.Label>
                      <InputGroup>
                        <InputGroup.Text><FaAlignJustify /></InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Enter purpose/description"
                          value={form.description}
                          onChange={(e) => setForm({ ...form, description: e.target.value })}
                          required
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>
  
                <hr className="my-4" />
  
                <h5 className="text-secondary fw-bold mb-3">
                  <FaCalendarAlt className="me-2" />
                  Add Account
                </h5>
  
                <UseAmount
                  expenseItems={expenseItems}
                  updateExpense={updateExpense}
                  removeSubExpense={removeSubExpense}
                  removeAddExpense={removeAddExpense}
                  addExpense={addExpense}
                  isSubmitting={isSubmitting}
                />
  
                <div className="d-flex justify-content-between mt-4">
                  <Button variant="secondary" onClick={handleReset}>
                    <FaTrash className="me-2" />
                    Reset
                  </Button>
  
                  <Button variant="primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faSaveIcon} className="me-2" />
                        Save 
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
  
};

export default AddExpense;
