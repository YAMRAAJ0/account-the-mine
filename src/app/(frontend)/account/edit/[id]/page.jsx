'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Container, Form, Row, Col, InputGroup, Button, Spinner, Alert } from 'react-bootstrap';
import { FaRupeeSign } from 'react-icons/fa';
import UseAmount from '../../components/EdituseAmount';
import './style.css';

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const normalizeItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    ...item,
    id: item.id || makeId(),
    subexpense: Array.isArray(item.subexpense)
      ? item.subexpense.map((sub) => ({
          ...sub,
          id: sub.id || makeId(),
          addExpense: Array.isArray(sub.addExpense)
            ? sub.addExpense.map((add) => ({
                ...add,
                id: add.id || makeId(),
              }))
            : [],
        }))
      : [],
  }));
};

const EditExpense = () => {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [expense, setExpense] = useState(null);
  const [initialBalance, setInitialBalance] = useState('');
  const [description, setDescription] = useState('');
  const [expenseItems, setExpenseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const fetchExpense = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/account/${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error('Account record not found.');
        if (res.status === 403) throw new Error('You are not authorized to view this account.');
        throw new Error(`Failed to load account: ${res.statusText}`);
      }
      const data = await res.json();
      setDescription(data.description || '');
      setExpense(data);
      setInitialBalance(data.initialBalanceAmount !== undefined ? data.initialBalanceAmount : '');
      setExpenseItems(normalizeItems(data.addExpenseItems));
    } catch (err) {
      console.error('Failed to load expense:', err);
      setError(err.message || 'Failed to load account data.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/api/logout');
      return;
    }
    try {
      const parsedUser = JSON.parse(userData);
      const role = parsedUser.role;
      setUserRole(role);

      if (role !== 'admin' && role !== 'manager') {
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      } else {
        fetchExpense();
      }
    } catch (e) {
      console.error('Failed to parse user data or check role:', e);
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, [router, fetchExpense]);

  const updateExpense = useCallback((level, parentId, subId, addId, field, value) => {
    if (level === 'main' && field === 'items' && Array.isArray(value)) {
      setExpenseItems(value);
      return;
    }

    if (level === 'main') {
      setExpenseItems((prev) =>
        prev.map((item) => (item.id === parentId ? { ...item, [field]: value } : item)),
      );
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId ? { ...sub, [field]: value } : sub,
                ),
              }
            : item,
        ),
      );
    } else if (level === 'add') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId
                    ? {
                        ...sub,
                        addExpense: (sub.addExpense || []).map((add) =>
                          add.id === addId ? { ...add, [field]: value } : add,
                        ),
                      }
                    : sub,
                ),
              }
            : item,
        ),
      );
    }
  }, []);

  const removeSubExpense = useCallback((parentId, subIndex) => {
    setExpenseItems((prev) =>
      prev.map((item) =>
        item.id === parentId
          ? { ...item, subexpense: (item.subexpense || []).filter((_, i) => i !== subIndex) }
          : item,
      ),
    );
  }, []);

  const removeAddExpense = useCallback((parentId, subId, addIndex) => {
    setExpenseItems((prev) =>
      prev.map((item) =>
        item.id === parentId
          ? {
              ...item,
              subexpense: (item.subexpense || []).map((sub) =>
                sub.id === subId
                  ? { ...sub, addExpense: (sub.addExpense || []).filter((_, i) => i !== addIndex) }
                  : sub,
              ),
            }
          : item,
      ),
    );
  }, []);

  const addExpense = useCallback((level, parentId, subId) => {
    const newId = makeId();
    if (level === 'main') {
      setExpenseItems((prev) => [
        ...prev,
        { id: newId, amount: '', date: '', description: '', subexpense: [] },
      ]);
    } else if (level === 'sub') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: [
                  ...(item.subexpense || []),
                  { id: newId, amount: '', date: '', description: '', addExpense: [] },
                ],
              }
            : item,
        ),
      );
    } else if (level === 'add') {
      setExpenseItems((prev) =>
        prev.map((item) =>
          item.id === parentId
            ? {
                ...item,
                subexpense: (item.subexpense || []).map((sub) =>
                  sub.id === subId
                    ? {
                        ...sub,
                        addExpense: [
                          ...(sub.addExpense || []),
                          { id: newId, amount: '', date: '', description: '' },
                        ],
                      }
                    : sub,
                ),
              }
            : item,
        ),
      );
    }
  }, []);

  const totalUsed = useMemo(
    () => expenseItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0),
    [expenseItems],
  );

  const remainingBalance = useMemo(
    () => (parseFloat(initialBalance) || 0) - totalUsed,
    [initialBalance, totalUsed],
  );

  const saveChanges = useCallback(async () => {
    setSaving(true);
    setError(null);

    const parsedInitial = parseFloat(initialBalance);
    if (Number.isNaN(parsedInitial) || parsedInitial < 0) {
      setError('Initial Balance must be a non-negative number.');
      setSaving(false);
      return;
    }

    const hasInvalidExpenseItem = expenseItems.some(
      (item) =>
        !(item.description || '').trim() ||
        Number.isNaN(parseFloat(item.amount)) ||
        parseFloat(item.amount) < 0,
    );

    if (hasInvalidExpenseItem) {
      setError('All expense items must have a description and a non-negative number for the amount.');
      setSaving(false);
      return;
    }

    const updatedExpense = {
      ...expense,
      initialBalanceAmount: parsedInitial,
      description: description.trim(),
      addExpenseItems: expenseItems.map((item) => ({
        id: item.id,
        description: (item.description || '').trim(),
        amount: parseFloat(item.amount),
        date: item.date,
        subexpense: (item.subexpense || []).map((sub) => ({
          id: sub.id,
          description: (sub.description || '').trim(),
          amount: parseFloat(sub.amount),
          date: sub.date,
          addExpense: (sub.addExpense || []).map((add) => ({
            id: add.id,
            description: (add.description || '').trim(),
            amount: parseFloat(add.amount),
            date: add.date,
          })),
        })),
      })),
      expenseUpdatedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`/api/account/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedExpense),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || errorData.error || 'Failed to save changes.');
      }

      router.push('/account');
    } catch (err) {
      console.error('Error saving:', err);
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [expense, initialBalance, description, expenseItems, id, router]);

  const handleCancel = useCallback(() => {
    router.push('/account');
  }, [router]);

  if (loading && (userRole === 'admin' || userRole === 'manager')) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p>Loading Cash Management data...</p>
      </div>
    );
  }

  if (error && !expense) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <h4>Error:</h4>
          <p>{error}</p>
          <Button onClick={() => router.push('/')}>Go to Dashboard</Button>
        </Alert>
      </Container>
    );
  }

  if (userRole !== 'admin' && userRole !== 'manager') {
    return null;
  }

  return (
    <div className="min-vh-100 bg-light">
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={10}>
            <div className="bg-white p-4 rounded shadow-sm">
              <h3 className="text-center text-primary fw-bold mb-4">
                Edit Cash Management
              </h3>

              {error && <Alert variant="danger" className="text-center">{error}</Alert>}

              <Form onSubmit={(e) => e.preventDefault()}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group controlId="name">
                      <Form.Label className="fw-semibold">Client Name</Form.Label>
                      <InputGroup>
                        <InputGroup.Text><FaRupeeSign /></InputGroup.Text>
                        <Form.Control
                          type="text"
                          value={expense?.nameOfAccount || 'N/A'}
                          readOnly
                          className="bg-light"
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
                          placeholder="Enter total received amount"
                          value={initialBalance}
                          onChange={(e) => setInitialBalance(e.target.value)}
                          required
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col>
                    <Form.Group controlId="description">
                      <Form.Label className="fw-semibold">Description</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3 text-center">
                  <Col xs={6}>
                    <div className="p-2 bg-light rounded">
                      <small className="text-muted">Total Used</small>
                      <div className="fw-bold text-danger">₹{totalUsed.toFixed(2)}</div>
                    </div>
                  </Col>
                  <Col xs={6}>
                    <div className="p-2 bg-light rounded">
                      <small className="text-muted">Remaining Balance</small>
                      <div className="fw-bold text-success">₹{remainingBalance.toFixed(2)}</div>
                    </div>
                  </Col>
                </Row>

                <hr className="my-4" />

                <h5 className="text-secondary fw-bold mb-3">Account Details</h5>
                <UseAmount
                  expenseItems={expenseItems}
                  updateExpense={updateExpense}
                  removeSubExpense={removeSubExpense}
                  removeAddExpense={removeAddExpense}
                  addExpense={addExpense}
                  saveChanges={saveChanges}
                  saving={saving}
                />

                <div className="d-flex justify-content-between mt-4">
                  <Button variant="outline-secondary" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button variant="primary" onClick={saveChanges} disabled={saving}>
                    {saving ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                        Saving...
                      </>
                    ) : (
                      'Save Changes'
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

export default EditExpense;
