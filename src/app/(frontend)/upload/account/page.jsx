//account upload
"use client";
import React, { useState } from "react";
import Papa from "papaparse";
import Message from "./message";

const BulkUpload = () => {
  const [csvData, setCsvData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertVariant, setAlertVariant] = useState("success");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);
  const [filter, setFilter] = useState("all");

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        setCsvData(results.data);
      },
    });
  };

  const handleBulkUpload = async () => {
    if (csvData.length === 0) {
      setAlertVariant("danger");
      setAlertMessage("Please upload a CSV file first.");
      return;
    }

    setIsUploading(true);
    setUploadResults([]);
    try {
      const formattedData = [];

      csvData.forEach((row) => {
        formattedData.push({
          clientName: row["CLIENT NAME"] || "",
          clientMobile: row["MOBILE NO."] || "",
          country: row["COUNTRY"] || "India",
          state: row["STATE"] || "",
          district: row["DISTRICT"] || "",
          tehsil: row["TEHSIL"] || "",
          near_village: row["VILLAGE"] || "",
          workDescription: row["WORK DESCRIPTION"] || "",
          amount: row["AMOUNT"] || "",
          description: row["DESCRIPTION (OPTION)"] || "",
          clientCreatedAt: new Date().toISOString(),
          clientUpdatedAt: new Date().toISOString(),
        });
      });

      // Upload row by row
      const results = [];
      for (let row of formattedData) {
        try {
          const res = await fetch("/api/clientaccounts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(row),
          });

          if (res.status === 201) {
            results.push({ row, status: "success" });
          } else if (res.status === 409) {
            results.push({ row, status: "duplicate" });
          } else {
            results.push({ row, status: "failed" });
          }
        } catch (err) {
          results.push({ row, status: "failed" });
        }
      }

      setUploadResults(results);
      setAlertVariant("success");
      setAlertMessage("Upload completed!");
    } catch (err) {
      setAlertVariant("danger");
      setAlertMessage(err.message || "Error during upload.");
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

  const successCount = uploadResults.filter((r) => r.status === "success").length;
  const failedCount = uploadResults.filter((r) => r.status === "failed").length;
  const duplicateCount = uploadResults.filter((r) => r.status === "duplicate").length;

  const filteredResults =
    filter === "all"
      ? uploadResults
      : uploadResults.filter((r) => r.status === filter);

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-8">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg mb-6">
        <h4 className="text-xl font-semibold mb-4 text-center">Bulk Upload Client Accounts</h4>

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
              isUploading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isUploading ? "Uploading..." : "Upload CSV"}
          </button>
        </div>
      </div>
     <Message uploadResults={uploadResults} setFilter={setFilter} filter={filter} successCount={successCount} failedCount={failedCount} filteredResults={filteredResults} handleDownloadSuccess={handleDownloadSuccess} />
    </div>
  );
};

export default BulkUpload;
