'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Container, Form, Button, Row, Col, Alert, Spinner, Card } from 'react-bootstrap';
import { FaSave, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const EditClientAccount = () => {
  const router = useRouter();
  const params = useParams();
  const clientId = params.id; 

  const [formData, setFormData] = useState({
    clientName: '',
    clientMobile: '',
    query_license: '',
    mining_license: '',
    near_village: '',
    tehsil: '',
    district: '',
    state: '',
    country: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userRole, setUserRole] = useState(null);

  // 1. Check user role for authorization
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const { role } = JSON.parse(userData);
      setUserRole(role);
      if (role !== 'admin' && role !== 'manager' && role !== 'staff') {
        setError('You do not have permission to access this page. Redirecting...');
        setTimeout(() => {
            localStorage.clear();
            router.push('/api/logout');
        }, 1500);
      }
    } else {
        setError('Authentication required. Redirecting to login...');
        setTimeout(() => router.push('/api/logout'), 1500);
    }
  }, [router]);

  // 2. Fetch existing client data
  useEffect(() => {
    if (clientId && (userRole === 'admin' || userRole === 'manager' || userRole === 'staff')) {
      const fetchClientData = async () => {
        setLoading(true);
        try {
          const response = await axios.get(`/api/client-accounts/${clientId}`);
          setFormData({
            clientName: response.data.clientName || '',
            clientMobile: response.data.clientMobile || '',
            query_license: response.data.query_license || '',
            mining_license: response.data.mining_license || '',
            near_village: response.data.near_village || '',
            tehsil: response.data.tehsil || '',
            district: response.data.district || '',
            state: response.data.state || '',
            country: response.data.country || '',
          });
        } catch (err) {
          setError('Failed to fetch client data. ' + (err.response?.data?.message || err.message));
        } finally {
          setLoading(false);
        }
      };
      fetchClientData();
    }
  }, [clientId, userRole]);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await axios.patch(`/api/client-accounts/${clientId}`, formData);
      setSuccess('Client account updated successfully!');
      setTimeout(() => {
        router.push('/client/account'); // Redirect to the list view after success
      }, 1500);
    } catch (err) {
      setError('Failed to update client. ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
        <p className="ms-2">Loading Client Data...</p>
      </div>
    );
  }
  
  if (userRole && userRole !== 'admin' && userRole !== 'manager' && userRole !== 'staff') {
    return (
        <Container className="mt-5 text-center">
            <Alert variant="danger">
                <FaExclamationTriangle className="me-2" /> {error}
            </Alert>
        </Container>
    );
  }

  return (
    <div className="pt-16">
    <Container className="py-4">
      <Card className="shadow-sm">
        <Card.Header as="h4" className="fw-bold text-center bg-dark text-white">
            Edit Client Account
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row className="mb-3">
              <Form.Group as={Col} md={6} controlId="clientName">
                <Form.Label className="fw-bold">Client Name</Form.Label>
                <Form.Control
                  type="text"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={6} controlId="clientMobile">
                <Form.Label className="fw-bold">Mobile Number</Form.Label>
                <Form.Control
                  type="text"
                  name="clientMobile"
                  value={formData.clientMobile}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={6} controlId="query_license">
                <Form.Label className="fw-bold">Query License</Form.Label>
                <Form.Control
                  type="text"
                  name="query_license"
                  value={formData.query_license}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={6} controlId="mining_license">
                <Form.Label className="fw-bold">Mining License</Form.Label>
                <Form.Control
                  type="text"
                  name="mining_license"
                  value={formData.mining_license}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>

            

            <Row className="mb-3">
              <Form.Group as={Col} md={6} controlId="near_village">
                <Form.Label className="fw-bold">Nearby Village</Form.Label>
                <Form.Control
                  type="text"
                  name="near_village"
                  value={formData.near_village}
                  onChange={handleChange}
                />
              </Form.Group>
              
            </Row>
            
            <Row className="mb-3">
              <Form.Group as={Col} md={4} controlId="district">
                <Form.Label className="fw-bold">District</Form.Label>
                <Form.Control
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="state">
                <Form.Label className="fw-bold">State</Form.Label>
                <Form.Control
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="country">
                <Form.Label className="fw-bold">Country</Form.Label>
                <Form.Control
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>

            <div className="d-flex justify-content-center gap-3 mt-4">
              <Button
                variant="secondary"
                onClick={() => router.back()}
                disabled={submitting}
              >
                <FaArrowLeft className="me-2" /> Go Back
              </Button>
              <Button 
                variant="success" 
                type="submit" 
                disabled={submitting}
                className="px-4"
              >
                {submitting ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                    <span className="ms-2">Saving...</span>
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" /> Save Changes
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container></div>
  );
};

export default EditClientAccount;