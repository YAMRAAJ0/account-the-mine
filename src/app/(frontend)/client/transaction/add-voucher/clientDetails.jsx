"use client";

import React, { useEffect, useState } from 'react';
import {Form, Row, Col, Card } from 'react-bootstrap';
import Select from 'react-select';

const ClientDetails = ({ clients, loadingClients, handleFormChange, form }) => {
  const selectedClient = clients.find(client => client.id === parseInt(form.clientName)) || {};

  const formattedClients = clients.map(client => ({
    value: client.id,
    label: `${client.clientName} - ${client.near_village}, ${client.tehsil}, ${client.district}, ${client.state}`,
    ...client
  }));

  const selectedOption = formattedClients.find(opt => opt.value === parseInt(form.clientName));

  const handleSelectChange = (option) => {
    if (option) {
      handleFormChange({ target: { name: 'clientName', value: option.value } });
    }
  };

  return (
          <Card className="mb-4 border-0 shadow-sm">
            <Card.Header className="bg-warning text-dark fw-bold fs-5"> Client Details</Card.Header>
             <Card.Body>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold fs-5">Client Name <span className="text-danger">*</span></Form.Label>
                      {loadingClients ? (
                        <div className="text-center">
                          <div className="spinner-border text-black" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        </div>
                      ) : (
                        <Select
                          options={formattedClients}
                          value={selectedOption}
                          onChange={handleSelectChange}
                          className="react-select-container"
                          classNamePrefix="react-select"
                          placeholder="Select or search client..."
                          required
                        />
                      )}
                    </Form.Group>
                  </Col>
                  
                  <Col md={12} className="mt-4">
                    <Card className="bg-light">
                      <Card.Body>
                        <h5 className="text-primary">Selected Client Details</h5>
                        <div className="row">
                          <div className="col-md-6">
                            <p><strong>Name:</strong> {selectedClient.clientName || '-'}</p>
                            <p><strong>Mobile:</strong> {selectedClient.clientMobile || '-'}</p>
                            <p><strong>Village:</strong> {selectedClient.near_village || '-'}</p>
                            <p><strong>Tehsil:</strong> {selectedClient.tehsil || '-'}</p>
                            <p><strong>District:</strong> {selectedClient.district || '-'}</p>
                          </div>
                          <div className="col-md-6">
                            <p><strong>State:</strong> {selectedClient.state || '-'}</p>
                            <p><strong>Country:</strong> {selectedClient.country || '-'}</p>
                            <p><strong>Query License:</strong> {selectedClient.query_license || '-'}</p>
                            <p><strong>Mining License:</strong> {selectedClient.mining_license || '-'}</p>
                            <p><strong>Created At:</strong> {selectedClient.clientCreatedAt ? new Date(selectedClient.clientCreatedAt).toLocaleDateString() : '-'}</p>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
          </Card>
  );
};

export default ClientDetails;