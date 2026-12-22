export default function Delete({
  transaction,
  showDeleteModal,
  handleCancelDelete,
  handleDelete,
}) {
  if (!showDeleteModal) return null;

  return (
    <div className="fixed inset-0 flex text-black items-center justify-center bg-opacity-50 z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-lg font-semibold text-gray-800">
            Delete Transaction
          </h2>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={handleCancelDelete}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="mt-4">
          <p className="text-gray-600 mb-3">
            Are you sure you want to delete this transaction?
          </p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>
              <strong>Name of Expense:</strong> {transaction?.nameOfExpense}
            </li>
            <li>
              <strong>Initial Amount:</strong> {transaction?.initialBalanceAmount}
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={handleCancelDelete}
            className="px-4 py-2 rounded-lg border border-gray-300 
                       text-gray-700 hover:bg-gray-100 
                       transition"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 rounded-lg bg-red-600 text-white 
                       hover:bg-red-700 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
