"use client";
import React, { useRef, useState } from "react";
import Papa from "papaparse";
import { Button, Alert, Spinner, Container, Row, Col, Card } from "react-bootstrap";

const UpdateBulkTransactionUpload = () => {
  const [csvData, setCsvData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertVariant, setAlertVariant] = useState("success");
  const [isUploading, setIsUploading] = useState(false);

  const abortControllerRef = useRef(null);
  const clientCache = {};

  const normalize = (str) =>
    str?.trim().toLowerCase().replace(/\s+/g, " ").replace(/[()]/g, "") || "";

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        console.log("Parsed CSV Data:", results.data);
        setCsvData(results.data);
      },
    });
  };

  const resolveClientAccount = async (row, signal) => {
    const matchKey = `${normalize(row["CLIENT NAME"])}|${normalize(row["STATE"])}|${normalize(
      row["DISTRICT"]
    )}|${normalize(row["TEHSIL"])}|${normalize(row["VILLAGE"])}`;

    if (clientCache[matchKey]) return clientCache[matchKey];

    try {
      const res = await fetch(
        `/api/client-accounts?where[clientName][like]=${encodeURIComponent(
          normalize(row["CLIENT NAME"])
        )}&where[state][like]=${encodeURIComponent(normalize(row["STATE"]))}&where[district][like]=${encodeURIComponent(
          normalize(row["DISTRICT"])
        )}&where[tehsil][like]=${encodeURIComponent(normalize(row["TEHSIL"]))}&where[near_village][like]=${encodeURIComponent(
          normalize(row["VILLAGE"])
        )}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
          signal,
        }
      );

      const data = await res.json();
      if (data?.docs?.length) {
        const clientAccountId = data.docs[0].id;
        clientCache[matchKey] = clientAccountId;
        return clientAccountId;
      }
    } catch (err) {
      console.error("Client lookup failed:", err);
    }

    return null;
  };

  const processInBatches = async (rows, batchSize = 20, signal) => {
    const results = [];
    const failedRows = [];

    for (let i = 0; i < rows.length; i += batchSize) {
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");

      const chunk = rows.slice(i, i + batchSize);

      const batch = await Promise.all(
        chunk.map(async (row) => {
          let clientAccountId = null;

          try {
            clientAccountId = await resolveClientAccount(row, signal);
            if (!clientAccountId) {
              failedRows.push(row);
              return null;
            }
          } catch (err) {
            console.warn("Client lookup failed for row:", row, err);
          }

          return {
            clientName: clientAccountId ,
            date: row["DATE"] || "",
            challan_no: row["CHALLAN NO"] || "",
            truck_no: row["TRUCK NO"] || "",
            quantity: row["QUANTITY"] || "",
            rate: row["RATE"] || "",
            totalAmount: row["AMOUNT"] || "",
            remarks: row["REMARKS"] || "",
            workingStage: [
              {
                workingStage: row["WORK DESCRIPTION"] || "",
                workingDescription: row["AMOUNT"] || "",
                workstatus: "incomplete",
              },
            ],
            description: row["DESCRIPTION"] || "", 
          };
        })
      );

      results.push(...batch.filter(Boolean));
    }

    return { validRows: results, failedRows };
  };

  const handleBulkUpload = async () => {
    if (!csvData.length) {
      setAlertVariant("danger");
      setAlertMessage("Please upload a CSV file first.");
      return;
    }

    setIsUploading(true);
    abortControllerRef.current = new AbortController();

    try {
      const { validRows, failedRows } = await processInBatches(
        csvData,
        20,
        abortControllerRef.current.signal
      );

      if (!validRows.length) {
        setAlertVariant("warning");
        setAlertMessage("No valid transactions to upload (no matching clients).");
        console.log("Rows skipped (no matching client):", failedRows);
        return;
      }

      const res = await fetch("/api/client-transaction/bulkupdate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(validRows),
        signal: abortControllerRef.current.signal,
      });

      const data = await res.json();
      console.log("Client API response:", data);

      if (!res.ok) throw new Error(data.error || "Bulk transaction upload failed");

      if (data.errors?.length) {
        setAlertVariant("warning");
        setAlertMessage(
          `Updated ${data.updated?.length || 0} transactions, but ${data.errors.length} failed. Check console for details.`
        );
        console.error("Failed transactions:", data.errors);
      } else {
        setAlertVariant("success");
        setAlertMessage(`🎉 All transactions updated successfully!`);
      }

      if (failedRows.length) console.log("Rows skipped (no matching client):", failedRows);
    } catch (err) {
      if (err.name === "AbortError") {
        setAlertVariant("warning");
        setAlertMessage("Upload stopped by user.");
      } else {
        console.error("Upload error:", err);
        setAlertVariant("danger");
        setAlertMessage(err.message || "Error during upload.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleStopUpload = () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
  };

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Card className="p-4 shadow-lg text-center">
            <h4 className="mb-3">Bulk Upload Transactions</h4>

            {alertMessage && <Alert variant={alertVariant}>{alertMessage}</Alert>}

            <input type="file" accept=".csv" onChange={handleFileUpload} className="form-control" />

            <div className="mt-3 d-flex gap-2">
              <Button variant="primary" onClick={handleBulkUpload} disabled={isUploading} className="w-100">
                {isUploading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" /> Uploading...
                  </>
                ) : (
                  "Upload CSV"
                )}
              </Button>

              {isUploading && (
                <Button variant="danger" onClick={handleStopUpload} className="w-100">
                  Stop Upload
                </Button>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default UpdateBulkTransactionUpload;
