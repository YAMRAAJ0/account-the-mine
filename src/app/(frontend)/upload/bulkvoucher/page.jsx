"use client";
import React, { useRef, useState } from "react";
import Papa from "papaparse";
import Message from "./message";

const BulkTransactionUpload = () => {
  const [csvData, setCsvData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertVariant, setAlertVariant] = useState("success");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);
  const abortControllerRef = useRef(null);
  const [filter, setFilter] = useState("all");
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
          try {
            const clientAccountId = await resolveClientAccount(row, signal);
            if (!clientAccountId) {
              failedRows.push(row);
              return { row, status: "failed" };
            }

            return {
              row,
              status: "success",
              payload: {
                clientName: clientAccountId,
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
              },
            };
          } catch (err) {
            console.warn("Error processing row:", row, err);
            failedRows.push(row);
            return { row, status: "failed" };
          }
        })
      );

      results.push(...batch);
    }

    return { results, failedRows };
  };

  const handleBulkUpload = async () => {
    if (!csvData.length) {
      setAlertVariant("danger");
      setAlertMessage("Please upload a CSV file first.");
      return;
    }

    setIsUploading(true);
    setUploadResults([]);
    abortControllerRef.current = new AbortController();

    try {
      const { results } = await processInBatches(csvData, 20, abortControllerRef.current.signal);

      const validRows = results.filter((r) => r.status === "success");
      const failedRows = results.filter((r) => r.status === "failed");

      if (!validRows.length) {
        setAlertVariant("warning");
        setAlertMessage("No valid transactions to upload (no matching clients).");
      } else {
        const res = await fetch("/api/client-transaction/bulk", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
          body: JSON.stringify(validRows.map((r) => r.payload)),
          signal: abortControllerRef.current.signal,
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Bulk transaction upload failed");

        if (data.errors?.length) {
          setAlertVariant("warning");
          setAlertMessage(
            `Uploaded ${data.inserted.length} transactions, but ${data.errors.length} failed. Check console for details.`
          );
          console.error("Failed transactions:", data.errors);
        } else {
          setAlertVariant("success");
          setAlertMessage(`🎉 All transactions uploaded successfully!`);
        }
      }

      setUploadResults(results);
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

  const handleDownloadSuccess = () => {
    const successful = uploadResults.filter((r) => r.status === "success");
    const csv = Papa.unparse(successful.map((r) => r.row));
    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "successful_uploads.csv";
    link.click();
  };

  const filteredResults =
    filter === "all" ? uploadResults : uploadResults.filter((res) => res.status === filter);

  const successCount = uploadResults.filter((r) => r.status === "success").length;
  const failedCount = uploadResults.filter((r) => r.status === "failed").length;

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-8">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg mb-6">
        <h4 className="text-xl font-semibold mb-4 text-center">Bulk Upload Transactions</h4>

        {alertMessage && (
          <div
            className={`mb-4 px-4 py-2 rounded-md text-sm font-medium text-center ${
              alertVariant === "success"
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {alertMessage}
          </div>
        )}

        <input
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-700 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleBulkUpload}
            disabled={isUploading}
            className={`w-full flex items-center justify-center px-4 py-2 rounded-lg font-medium text-white transition ${
              isUploading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isUploading ? "Uploading..." : "Upload CSV"}
          </button>
        </div>
      </div>

      <Message
        uploadResults={uploadResults}
        setFilter={setFilter}
        filter={filter}
        successCount={successCount}
        failedCount={failedCount}
        filteredResults={filteredResults}
        handleDownloadSuccess={handleDownloadSuccess}
      />
    </div>
  );
};



export default BulkTransactionUpload;
