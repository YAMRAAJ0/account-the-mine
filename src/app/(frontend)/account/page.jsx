
'use client'; 
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Table, Form, InputGroup, Button, Modal, Row, Col, Spinner, Alert, Card } from 'react-bootstrap';
import { FaRupeeSign, FaEye, FaSearch, FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboard } from '@fortawesome/free-solid-svg-icons';
import { DeleteComponent, EditComponent, AddComponent } from '../components/button';
import ViewDetail from './components/view';
import axios from 'axios';
import './style.css';
import {formatDate, formatTime} from "../components/dateformate";

const ViewExpense = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const itemsPerPage = 10; 
  const [currentPage, setCurrentPage] = useState(1); 
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [allExpenses, setAllExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const userData = localStorage.getItem('user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUserRole(parsedUser.role);
          if (parsedUser.role !== 'admin' && parsedUser.role !== 'manager') {
            setError("You do not have permission. Redirecting...");
            setTimeout(() => {
              localStorage.clear();
              window.location.href = '/api/logout';
            }, 1500);
          }
        } else {
          setError("No user data found. Redirecting...");
          setTimeout(() => {
            localStorage.clear();
            window.location.href = '/api/logout';
          }, 1500);
        }
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setError("Error processing user data. Please try logging in again.");
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    }
  }, []); 

  useEffect(() => {
    if (userRole === 'admin' || userRole === 'manager') {
      const fetchExpenses = async () => {
        setLoading(true);
        setError(null); 
        try {
          const response = await axios.get('/api/account?limit=10000'); 
          const expenses = response.data.docs || []; 
          setAllExpenses(expenses); 
          setFilteredExpenses(expenses); 
        } catch (err) {
          console.error('Failed to fetch expenses:', err);
          setError(`Error fetching expenses: ${err.message || 'Please try again.'}`);
        } finally {
          setLoading(false); 
        }
      };
      fetchExpenses();
    }
  }, [userRole]); 

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
    setCurrentPage(1); 

    const filtered = allExpenses.filter((expense) =>
      expense.nameOfAccount.toLowerCase().includes(value)
    );
    setFilteredExpenses(filtered);
  };

  const handleView = (expense) => {
    const total = expense.addExpenseItems?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;
    const remaining = (expense.initialBalanceAmount || 0) - total;
    setSelectedExpense({ ...expense, totalExpense: total, remainingAmount: remaining });
    setShowModal(true);
  };

  const handleEdit = (id) => {
    router.push(`/account/edit/${id}`);
  };
  const currentItems = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

  const renderPagination = () => {
    const pages = [];

    if (currentPage > 1) {
      pages.push(<Button key="prev" onClick={() => setCurrentPage(currentPage - 1)}><FaAngleLeft /> Prev</Button>);
    }

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(
          <Button
            key={i}
            variant={i === currentPage ? "dark" : "outline-primary"}
            onClick={() => setCurrentPage(i)}
          >
            {i}
          </Button>
        );
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push(<span key={`ellipsis-${i}`} className="mx-2">...</span>);
      }
    }

    if (currentPage < totalPages) {
      pages.push(<Button key="next" onClick={() => setCurrentPage(currentPage + 1)}>Next <FaAngleRight /></Button>);
    }

    return <div className="d-flex flex-wrap gap-2 justify-content-center my-3">{pages}</div>;
  };

  if (loading || userRole === null) {
    return (
      <>
       
        <Container fluid className="py-3 text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-2">Checking access permissions...</p>
        </Container>
      </>
    );
  }

  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <Container className="text-center mt-5">
        <Alert variant="danger"><FontAwesomeIcon icon={faClipboard} className="me-2" /> {error}</Alert>
      </Container>
    );
  }

  const confirmDelete = (txn) => {
    setTransactionToDelete(txn);
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setTransactionToDelete(null);
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const response = await axios.delete(`/api/account/${transactionToDelete.id}`);
      if (response.status === 200) {
        // Remove the deleted expense from both lists
        setAllExpenses(prev => prev.filter(exp => exp.id !== transactionToDelete.id));
        setFilteredExpenses(prev => prev.filter(exp => exp.id !== transactionToDelete.id));
        
        setShowDeleteModal(false);
        setTransactionToDelete(null);
        setError("");
      }
    } catch (err) {
      console.error("Error deleting transaction:", err);
      setError("Failed to delete transaction. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="pt-16">
      <Container fluid className="py-4 ">
      <Row className="align-items-center mb-4 text-center text-md-start">
  {/* Title */}
  <Col xs={12} md={4} className="mb-3 mb-md-0">
    <h4 className="fw-bold d-flex justify-content-center justify-content-md-start align-items-center">
      <FontAwesomeIcon icon={faClipboard} className="me-2" />
      View All Vendor's Accounts
    </h4>
  </Col>

  {/* Search Bar */}
  <Col xs={12} md={4} className="mb-3 mb-md-0">
    <InputGroup className="mx-auto" style={{ maxWidth: "100%" }}>
      <InputGroup.Text><FontAwesomeIcon icon={FaSearch} /></InputGroup.Text>
      <Form.Control
        type="text"
        placeholder="Search by Name"
        value={searchTerm}
        onChange={handleSearch}
      />
    </InputGroup>
  </Col>

  {/* Add Vendor Button */}
  <Col xs={12} md={4}>
    <AddComponent title="Add Cash" router={router} route="/account/add" />
  </Col>
</Row>

  
        {error && <Alert variant="danger" className="text-center">{error}</Alert>}
  
        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0 text-center align-middle">
                <thead className="table-light">
                  <tr className="text-nowrap ">
                    <th>#</th>
                    <th>Client Name</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Total Received </th>
                    <th>Used </th>
                    <th>Remaining </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((expense, index) => {
                      const total = expense.addExpenseItems?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;
                      const remaining = (expense.initialBalanceAmount || 0) - total;
  
                      return (
                        <tr key={expense.id}>
                          <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                          <td className="fw-semibold">{expense.nameOfAccount}</td>
                          <td>{formatDate(expense.expenseCreatedAt)}</td>
                          <td>{formatTime(expense.expenseCreatedAt)}</td>
                          <td>
                            <div className="flex items-center justify-center gap-1">
                              <FaRupeeSign />
                              {expense.initialBalanceAmount?.toFixed(2) || "0.00"}
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center justify-center gap-1">
                              <FaRupeeSign />
                              {total.toFixed(2)}
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center justify-center gap-1">
                              <FaRupeeSign />
                              {remaining.toFixed(2)}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex justify-content-center gap-2">
                              <Button variant="outline-info" size="sm" onClick={() => handleView(expense)}>
                                <FaEye />
                              </Button>
                              <EditComponent router={router} route="/account/edit" id={expense.id} />
                              <DeleteComponent  confirmDelete={confirmDelete} transaction={expense} />
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-secondary py-4">No expenses found</td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
  
        <Modal show={showDeleteModal} onHide={handleCancelDelete}>
          <Modal.Header closeButton>
            <Modal.Title>Delete Transaction</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>Are you sure you want to delete this transaction?</p>
            <ul>
              <li><strong>Client:</strong> {transactionToDelete?.nameOfAccount}</li>
              <li><strong>Amount:</strong> ₹{transactionToDelete?.initialBalanceAmount?.toFixed(2)}</li>
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCancelDelete}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </Modal.Footer>
        </Modal>
        {renderPagination()}
      </Container>
  
      <ViewDetail showModal={showModal} setShowModal={setShowModal} selectedExpense={selectedExpense} />

    </div>
  );
  
};

export default ViewExpense;
