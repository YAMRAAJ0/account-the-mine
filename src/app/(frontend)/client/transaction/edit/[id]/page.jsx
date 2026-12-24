"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { Container, Form, Button, Row, Col, Alert, Spinner } from "react-bootstrap";
import { TbTransactionRupee, TbPlus } from "react-icons/tb";
import { FaSave, FaExclamationTriangle } from "react-icons/fa";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScrewdriverWrench, faMoneyCheckDollar, faCheckCircle, faClock } from "@fortawesome/free-solid-svg-icons";
import {formatDate, formatTime} from "../../../../components/dateformate";
import AppLoader from "../../../../components/AppLoader";
import axios from 'axios';

const EditClientTransaction = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const transactionId = params.id; 

  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true); 
  const [submitting, setSubmitting] = useState(false);
  const [referringPage, setReferringPage] = useState('/transactions');

  const [form, setForm] = useState({
    clientName: "", 
    query_license: "", 
    near_village: "", 
    description: "",
    paymentstatus: "", 
    totalAmount: "", 
    totalAmountclient: "", 
    remainingAmount: "", 
  });

  const [clientId, setClientId] = useState("");
  const [queryLicenseId, setQueryLicenseId] = useState("");
  const [nearVillageId, setNearVillageId] = useState("");
  const [workingStages, setWorkingStages] = useState([{ 
    workingStage: "", 
    workingDescription: "",
    workstatus: "incomplete" 
  }]);
  
  const [workingStagesClient, setWorkingStagesClient] = useState([{ 
    workingStageclient: "", 
    workingDescriptionclient: "", 
    stageDate: ""
  }]);

  const [clientCreatedAt, setClientCreatedAt] = useState("");
  const [clientUpdatedAt, setClientUpdatedAt] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 1. Initialize referring page tracking
  useEffect(() => {
    // Check URL parameters for referring page
    const from = searchParams.get('from');
    const referer = searchParams.get('referer');
    
    if (from) {
      setReferringPage(from);
    } else if (referer) {
      setReferringPage(referer);
    } else {
      // Check document.referrer for fallback
      if (typeof window !== "undefined" && document.referrer) {
        const referrerUrl = new URL(document.referrer);
        const referrerPath = referrerUrl.pathname;
        
        // Detect specific pages
        if (referrerPath.includes('/transactions') || referrerPath.includes('/client/transaction')) {
          setReferringPage('/transactions');
        } else if (referrerPath.includes('/voucher')) {
          setReferringPage('/voucher');
        } else if (referrerPath.includes('/client/transaction/voucher')) {
          setReferringPage('/client/transaction/voucher');
        } else {
          // Default fallback
          setReferringPage('/transactions');
        }
      }
    }
  }, [searchParams]);

  // 2. Client-Side Access Control
  useEffect(() => {
    if (typeof window !== "undefined") {
      const userData = localStorage.getItem("user");
      let role = null;
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          role = parsedUser.role;
          setUserRole(role);
        } catch (parseError) {
          console.error("Error parsing user data from localStorage in EditClientTransaction:", parseError);
        }
      }

      if (role !== 'admin' && role !== 'manager' && role !== 'staff') {
        console.warn(`Unauthorized access attempt to EditClientTransaction by user with role: ${role || 'undefined'}. Redirecting...`);
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    }
  }, [router]);

  // 3. Fetch existing transaction data
  useEffect(() => {
    // Only proceed to fetch data if transactionId exists and userRole is determined to be authorized
    if (transactionId && (userRole === 'admin' || userRole === 'manager' || userRole === 'staff')) {
      const fetchTransaction = async () => {
        try {
          const res = await fetch(`/api/client-transaction/${transactionId}`);
          const data = await res.json();
          console.log(data.workingStageclient?.[0]?.stageDate);
          if (res.ok) {
            setForm({
              clientName: data.clientName?.clientName || "",
              query_license: data.query_license?.query_license || "",
              near_village: data.near_village?.near_village || "",
              description: data.description || "",
              paymentstatus: data.paymentstatus || "pending",
              totalAmount: data.totalAmount?.toString() || "",
              totalAmountclient: data.totalAmountclient?.toString() || "",
              remainingAmount: data.remainingAmount?.toString() || "",
            });

            setClientId(data.clientName?.id || data.clientName?._id || "");
            setQueryLicenseId(data.query_license?.id || data.query_license?._id || "");
            setNearVillageId(data.near_village?.id || data.near_village?._id || "");
            setWorkingStages(data.workingStage?.length > 0 ?
              data.workingStage.map(s => ({ 
                workingStage: s.workingStage || '', 
                workingDescription: s.workingDescription || '',
                workstatus: s.workstatus || 'incomplete'
              })) :
              [{ workingStage: "", workingDescription: "", workstatus: "incomplete" }]
            );

            setWorkingStagesClient(data.workingStageclient?.length > 0 ?
              data.workingStageclient.map(s => ({ 
                workingStageclient: s.workingStageclient || '', 
                workingDescriptionclient: s.workingDescriptionclient || '', 
                stageDate: s.stageDate || '' 
              })) :
              [{ workingStageclient: "", workingDescriptionclient: "", stageDate: "" }]
            );

            setClientCreatedAt(data.clientCreatedAt);
            setClientUpdatedAt(data.clientUpdatedAt);
          } else {
            setError(data.message || "Error loading transaction data.");
            console.error("Failed to fetch transaction:", data);
          }
        } catch (err) {
          console.error("Fetch error:", err);
          setError("Failed to load transaction. Please check your network connection.");
        } finally {
          setLoading(false);
        }
      };

      fetchTransaction();
    } else if (userRole && userRole !== 'admin' && userRole !== 'manager' && userRole !== 'staff') {
      setLoading(false);
    }
  }, [transactionId, userRole]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const updateStage = (index, field, value) => {
    const updated = [...workingStages];
    updated[index] = { ...updated[index], [field]: value };
    setWorkingStages(updated);
  };

  const addStage = () => {
    setWorkingStages([{ 
      workingStage: "", 
      workingDescription: "",
      workstatus: "incomplete" 
    }, ...workingStages]);
  };

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      const updated = workingStages.filter((_, i) => i !== index);
      setWorkingStages(updated);
    }
  };

  const updateStageClient = (index, field, value) => {
    const updated = [...workingStagesClient];
    updated[index] = { ...updated[index], [field]: value };
    setWorkingStagesClient(updated);
  };

  const addStageClient = () => {
    setWorkingStagesClient([{ 
      workingStageclient: "", 
      workingDescriptionclient: "", 
      stageDate: ""
    }, ...workingStagesClient]);
  };

  const removeStageClient = (index) => {
    if (workingStagesClient.length > 1) {
      const updated = workingStagesClient.filter((_, i) => i !== index);
      setWorkingStagesClient(updated);
    }
  };

  const getTotalAmount = () => {
    const workTotal = workingStages.reduce((sum, s) => sum + (parseFloat(s.workingDescription) || 0), 0);
    return workTotal;
  };
  
  const getTotalAmountClient = () => {
    const workTotalClient = workingStagesClient.reduce((sum, s) => sum + (parseFloat(s.workingDescriptionclient) || 0), 0);
    return workTotalClient;
  };

  const getRemainingAmount = () => {
    return getTotalAmount() - getTotalAmountClient();
  };

  // Helper function to filter out empty client stages
  const getValidClientStages = () => {
    return workingStagesClient.filter(stage => 
      stage.workingStageclient.trim() !== '' || 
      stage.workingDescriptionclient.trim() !== '' || 
      stage.stageDate.trim() !== ''
    );
  };

  // Helper function to handle back navigation
  const handleGoBack = () => {
    console.log(`Navigating back to: ${referringPage}`);
    router.push(referringPage);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    // Filter out completely empty client stages
    const validClientStages = getValidClientStages();

    const payload = {
      clientName: clientId,
      query_license: queryLicenseId,
      near_village: nearVillageId,
      paymentstatus: form.paymentstatus,
      clientCreatedAt: clientCreatedAt,
      clientUpdatedAt: new Date().toISOString(),
      totalAmount: getTotalAmount(),
      totalAmountclient: getTotalAmountClient(),
      remainingAmount: getRemainingAmount(),
      workingStage: workingStages.map((s) => ({
        workingStage: s.workingStage || '',
        workingDescription: s.workingDescription || '',
        workstatus: s.workstatus || 'incomplete'
      })),
      workingStageclient: validClientStages.map((s) => ({
        workingStageclient: s.workingStageclient || '',
        workingDescriptionclient: s.workingDescriptionclient || '',
        stageDate: s.stageDate || ''
      })),
      description: form.description || '',
    };

    try {
      const response = await axios.patch(`/api/clienttransaction/${transactionId}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      if (response.status === 200) {
        setSuccess("Client transaction updated successfully!");
        setTimeout(() => {
          setSuccess("");
          // Redirect based on referring page
          console.log(`Redirecting to: ${referringPage}`);
          router.push(referringPage);
        }, 1000);
      } else {
        setError(response.data?.message || "Failed to update transaction. Please try again.");
        console.error("API error:", response.data);
      }
    } catch (err) {
      console.error("Submission failed:", err);
      if (err.response) {
        setError(err.response.data?.message || "Failed to update transaction. Please try again.");
      } else {
        setError("An unexpected error occurred. Please check your network connection.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || userRole === null) {
    return <AppLoader label="Loading transaction..." />;
  }

  if (userRole !== 'admin' && userRole !== 'manager' && userRole !== 'staff') {
    return (
      <>
        <Container className="mt-5 text-center">
          <Alert variant="danger" className="fw-semibold">
            <FaExclamationTriangle className="me-2" />
            You do not have permission to access this page. Redirecting...
          </Alert>
        </Container>
      </>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0 inline-flex items-center gap-2">
            <TbTransactionRupee className="text-amber-500 w-5 h-5" /> Edit Client Transaction
          </h4>
        </div>

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')} className="text-center text-xs sm:text-sm fw-semibold py-2">
            <FaExclamationTriangle className="me-1" /> {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess('')} className="text-center text-xs sm:text-sm fw-semibold py-2">
            {success}
          </Alert>
        )}

        <Form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Compact Client & Meta Card */}
          <div className="ui-card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 m-0">Client Info</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border ${
                form.paymentstatus === 'paid' || form.paymentstatus === 'received'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {form.paymentstatus || 'N/A'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="col-span-2 sm:col-span-1 rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] text-slate-400">Client Name</span>
                <span className="block font-bold text-slate-900 truncate">{form.clientName || '—'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] text-slate-400">Query Lic.</span>
                <span className="block font-semibold text-slate-800 truncate">{form.query_license || '—'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] text-slate-400">Village</span>
                <span className="block font-semibold text-slate-800 truncate">{form.near_village || '—'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] text-slate-400">Created</span>
                <span className="block font-semibold text-slate-800 truncate">{clientCreatedAt ? formatDate(clientCreatedAt) : '—'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2 sm:col-span-2">
                <span className="block text-[10px] text-slate-400">Updated</span>
                <span className="block font-semibold text-slate-800 truncate">
                  {clientUpdatedAt ? (
                    <>
                      {formatDate(clientUpdatedAt)}
                      <span className="hidden sm:inline"> · {formatTime(clientUpdatedAt)}</span>
                    </>
                  ) : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Our Working Stages */}
          <div className="ui-card overflow-hidden">
            <div className="flex items-center justify-between gap-2 bg-slate-800 px-3 py-2.5 text-white">
              <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                <FontAwesomeIcon icon={faScrewdriverWrench} className="text-amber-400" /> Working Stages
              </span>
              <button
                type="button"
                onClick={addStage}
                className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-slate-100 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
              >
                <TbPlus size={14} /> Add Stage
              </button>
            </div>

            <div className="p-2.5 sm:p-3 space-y-2.5">
              {workingStages.map((stage, index) => (
                <div key={`our-stage-${index}`} className="border border-slate-200 border-l-4 border-l-indigo-500 rounded-xl p-2.5 bg-slate-50">
                  <Row className="g-2 align-items-end">
                    <Col xs={12} md={5}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Work Description</Form.Label>
                      <Form.Control
                        placeholder="Work Description"
                        value={stage.workingStage}
                        onChange={(e) => updateStage(index, 'workingStage', e.target.value)}
                      />
                    </Col>
                    <Col xs={7} md={3}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Amount (₹)</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="0"
                        value={stage.workingDescription}
                        onChange={(e) => updateStage(index, 'workingDescription', e.target.value)}
                      />
                    </Col>
                    <Col xs={5} md={2}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Status</Form.Label>
                      <span className={`flex w-full items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[10px] font-bold uppercase whitespace-nowrap ${
                        stage.workstatus === 'complete'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-amber-100 border-amber-200 text-amber-800'
                      }`}>
                        <FontAwesomeIcon icon={stage.workstatus === 'complete' ? faCheckCircle : faClock} />
                        {stage.workstatus}
                      </span>
                    </Col>
                    <Col xs={12} md={2}>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeStage(index)}
                        disabled={workingStages.length === 1}
                        className="w-100 fw-semibold"
                      >
                        Remove
                      </Button>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          </div>

          {/* Client Working Stages */}
          <div className="ui-card overflow-hidden">
            <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white">
              <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                <FontAwesomeIcon icon={faMoneyCheckDollar} className="text-emerald-400" /> Client&apos;s Stages
              </span>
              <button
                type="button"
                onClick={addStageClient}
                className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-slate-100 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
              >
                <TbPlus size={14} /> Add Stage
              </button>
            </div>

            <div className="p-2.5 sm:p-3 space-y-2.5">
              {workingStagesClient?.map((stage, index) => (
                <div key={`client-stage-${index}`} className="border border-slate-200 border-l-4 border-l-emerald-500 rounded-xl p-2.5 bg-slate-50">
                  <Row className="g-2 align-items-end">
                    <Col xs={12} md={4}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Description</Form.Label>
                      <Form.Control
                        placeholder="Advance, Installment..."
                        value={stage.workingStageclient}
                        onChange={(e) => updateStageClient(index, 'workingStageclient', e.target.value)}
                      />
                    </Col>
                    <Col xs={6} md={3}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Paid Amount (₹)</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="0"
                        value={stage.workingDescriptionclient}
                        onChange={(e) => updateStageClient(index, 'workingDescriptionclient', e.target.value)}
                      />
                    </Col>
                    <Col xs={6} md={3}>
                      <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={stage?.stageDate ? new Date(stage.stageDate).toISOString().split('T')[0] : ''}
                        onChange={(e) => updateStageClient(index, 'stageDate', e.target.value)}
                      />
                    </Col>
                    <Col xs={12} md={2}>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeStageClient(index)}
                        disabled={workingStagesClient.length === 1}
                        className="w-100 fw-semibold"
                      >
                        Remove
                      </Button>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Column Summary */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="ui-stat-card py-2.5 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-slate-500 m-0">Our Side</p>
              <p className="text-xs sm:text-base font-extrabold text-slate-900 mt-0.5 mb-0 truncate">₹{getTotalAmount().toFixed(2)}</p>
            </div>
            <div className="ui-stat-card py-2.5 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Paid</p>
              <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">₹{getTotalAmountClient().toFixed(2)}</p>
            </div>
            <div className="ui-stat-card py-2.5 px-1.5">
              <p className="text-[9px] font-semibold uppercase text-amber-600 m-0">Remaining</p>
              <p className="text-xs sm:text-base font-extrabold text-amber-700 mt-0.5 mb-0 truncate">₹{getRemainingAmount().toFixed(2)}</p>
            </div>
          </div>

          {/* Description */}
          <div className="ui-card p-3">
            <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Description (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Optional notes or remarks..."
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-1">
            <button
              type="submit"
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs sm:text-sm font-bold d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap shadow-sm disabled:opacity-60 transition"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner animation="border" size="sm" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave /> Save Changes
                </>
              )}
            </button>
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-nowrap transition"
              onClick={handleGoBack}
            >
              Go Back
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default EditClientTransaction;