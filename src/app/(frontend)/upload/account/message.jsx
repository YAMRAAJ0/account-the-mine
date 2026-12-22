import { CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/solid";
export default function Message(param) {
  let { uploadResults, setFilter, filter, successCount, failedCount, filteredResults, handleDownloadSuccess } = param;
  return (
        <div>
       {uploadResults.length > 0 && (
        <div className="w-full max-w-2xl bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h5 className="text-lg font-semibold">Upload Results</h5>
            <div className="flex gap-2">
              <button
                onClick={() => setFilter("all")}
                className={`px-3 py-1 rounded-md text-sm ${
                  filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"
                }`}
              >
                All ({uploadResults.length})
              </button>
              <button
                onClick={() => setFilter("success")}
                className={`px-3 py-1 rounded-md text-sm ${
                  filter === "success" ? "bg-green-600 text-white" : "bg-gray-200"
                }`}
              >
                Success ({successCount})
              </button>
              <button
                onClick={() => setFilter("duplicate")}
                className={`px-3 py-1 rounded-md text-sm ${
                  filter === "duplicate"
                    ? "bg-yellow-600 text-white"
                    : "bg-gray-200"
                }`}
              >
                Duplicate ({duplicateCount})
              </button>
              <button
                onClick={() => setFilter("failed")}
                className={`px-3 py-1 rounded-md text-sm ${
                  filter === "failed" ? "bg-red-600 text-white" : "bg-gray-200"
                }`}
              >
                Failed ({failedCount})
              </button>
            </div>
          </div>

          {successCount > 0 && (
            <button
              onClick={handleDownloadSuccess}
              className="mb-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm"
            >
              Download Successful Uploads
            </button>
          )}

          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {filteredResults.map((res, idx) => (
              <li
                key={idx}
                className={`flex justify-between items-center p-2 rounded-lg border ${
                  res.status === "success"
                    ? "bg-green-50 border-green-200"
                    : res.status === "duplicate"
                    ? "bg-yellow-50 border-yellow-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <span className="text-sm text-gray-700 truncate">
                  {res.row.clientName} — {res.row.state}
                </span>
                {res.status === "success" ? (
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                ) : res.status === "duplicate" ? (
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600" />
                ) : (
                  <XCircleIcon className="h-5 w-5 text-red-600" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
        </div>
    );
}