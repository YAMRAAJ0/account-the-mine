import { useState, useMemo } from "react";
import axios from "axios";

export default function Checked({
  showCheckedModal,
  setShowCheckedModal,
  checkedExpenses,
  setCheckedExpenses,
}) {
  if (!showCheckedModal) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const [commonMessage, setCommonMessage] = useState("This expense has been checked ✅");
  const [requiredAmount, setRequiredAmount] = useState("");

  const totalRemaining = useMemo(
    () =>
      checkedExpenses.reduce(
        (sum, exp) => sum + (Number(exp.remainingAmount) || 0),
        0
      ),
    [checkedExpenses]
  );

  const handleSaveAll = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      let remainingRequired = Number(requiredAmount || 0);

      if (remainingRequired <= 0) {
        setError("Please enter a valid required amount.");
        return;
      }

      if (remainingRequired > totalRemaining) {
        setError(`Required amount cannot be greater than total remaining (${totalRemaining}).`);
        return;
      }

      const responses = await Promise.all(
        checkedExpenses.map((expense) => {
          if (remainingRequired <= 0)
            return axios.patch(`/api/expense/${expense.id}`, expense);

          const useAmount = Math.min(expense.remainingAmount || 0, remainingRequired);
          remainingRequired -= useAmount;

          const newItem = {
            amount: useAmount,
            date: today,
            description: commonMessage,
          };

          const updatedAddItems = [...(expense.addExpenseItems || []), newItem];

          const payload = {
            ...expense,
            addExpenseItems: updatedAddItems,
          };

          return axios.patch(`/api/expense/${expense.id}`, payload);
        })
      );

      const updatedExpenses = responses.map((res) => res.data);
      setCheckedExpenses(updatedExpenses);
      setIsEditing(false);
      setSuccess("Expenses saved successfully ✅");
      setTimeout(() => {
        setShowCheckedModal(false);
      }, 500);
      setTimeout(() => {
        window.location.href = "/expense";
      }, 1500);
    } catch (err) {
      console.error(err);
      setError("Failed to save changes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-5xl p-5 relative overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-lg"
          onClick={() => setShowCheckedModal(false)}
        >
          ✕
        </button>

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Checked Expenses</h2>
          {!isEditing ? (
            <button
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
              onClick={() => setIsEditing(true)}
            >
              Edit All
            </button>
          ) : (
            <button
              disabled={loading}
              className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
              onClick={handleSaveAll}
            >
              {loading ? "Saving..." : "Save All"}
            </button>
          )}
        </div>

        {/* ✅ Show error / success */}
        {error && <p className="text-red-500 mb-2">{error}</p>}
        {success && <p className="text-green-600 mb-2">{success}</p>}

        <div className="mb-4">
          <p className="font-medium text-gray-700 mb-2">
            Total Remaining Amount:{" "}
            <span className="font-bold text-blue-600">₹ {totalRemaining}</span>
          </p>

          <label className="block text-sm font-medium mb-1">
            Message for new expense item
          </label>
          <input
            type="text"
            className="border rounded p-2 w-full mb-2"
            value={commonMessage}
            onChange={(e) => setCommonMessage(e.target.value)}
          />

          <label className="block text-sm font-medium mb-1">Required Amount</label>
          <input
            type="number"
            className="border rounded p-2 w-full"
            value={requiredAmount}
            onChange={(e) => setRequiredAmount(e.target.value)}
            max={totalRemaining} // Prevent typing more than total
          />
        </div>
      </div>
    </div>
  );
}
