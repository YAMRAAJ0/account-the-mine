import { FaRupeeSign } from "react-icons/fa";
import { formatDate, formatTime } from "../../components/dateformate";

export default function ExpenseDetails({ showModal, setShowModal, selectedExpense }) {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl p-5 relative overflow-y-auto max-h-[90vh]">
        {/* Close Button */}
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-lg"
          onClick={() => setShowModal(false)}
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-lg md:text-xl font-semibold mb-4 text-gray-800 text-center md:text-left">
          Expense Details
        </h2>

        {/* Body */}
        {selectedExpense && (
          <div className="space-y-4">
            {/* General Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700 text-sm md:text-base">
              <p>
                <strong>Name of Expense:</strong> {selectedExpense.nameOfExpense}
              </p>
              <p className="flex items-center gap-1">
                <strong>Initial Amount:</strong>
                <FaRupeeSign className="inline" />
                {selectedExpense.initialBalanceAmount?.toFixed(2) || "0.00"}
              </p>
              <p>
                <strong>Last Updated Date:</strong>{" "}
                {formatDate(selectedExpense.expenseUpdatedAt)}
              </p>
              <p>
                <strong>Last Updated Time:</strong>{" "}
                {formatTime(selectedExpense.expenseUpdatedAt)}
              </p>
              <p className="flex items-center gap-1">
                <strong>Total Expense:</strong>
                <FaRupeeSign className="inline" />
                {selectedExpense.totalExpense?.toFixed(2) || "0.00"}
              </p>
              <p className="flex items-center gap-1">
                <strong>Remaining Amount:</strong>
                <FaRupeeSign className="inline" />
                {selectedExpense.remainingAmount?.toFixed(2) || "0.00"}
              </p>
              <p className="sm:col-span-2">
                <strong>Description:</strong> {selectedExpense.description}
              </p>
            </div>

            {/* Expense Items */}
            {selectedExpense.addExpenseItems?.length > 0 && (
              <div className="pt-4 border-t border-gray-300">
                <h3 className="text-base md:text-lg font-semibold text-blue-600 mb-2">
                  Expense Items:
                </h3>
                <div className="pl-2 sm:pl-4 space-y-3 text-sm md:text-base">
                  {selectedExpense.addExpenseItems.map((mainItem, mainIdx) => (
                    <div key={mainIdx} className="space-y-2">
                      {/* Main Item */}
                      <div className="text-gray-800 font-medium">
                        {mainItem.description} –{" "}
                        <FaRupeeSign className="inline" />{" "}
                        {mainItem.amount?.toFixed(2) || "0.00"} –{" "}
                        {formatDate(mainItem.date)}
                      </div>

                      {/* Subexpense */}
                      {mainItem.subexpense?.length > 0 && (
                        <div className="pl-3 sm:pl-5 border-l-2 border-gray-300 space-y-2">
                          {mainItem.subexpense.map((subItem, subIdx) => (
                            <div key={subIdx} className="space-y-1">
                              <div className="text-gray-700">
                                {subItem.description} –{" "}
                                <FaRupeeSign className="inline" />{" "}
                                {subItem.amount?.toFixed(2) || "0.00"} –{" "}
                                {formatDate(subItem.date)}
                              </div>

                              {/* Nested AddExpense */}
                              {subItem.addExpense?.length > 0 && (
                                <div className="pl-3 sm:pl-5 border-l-2 border-gray-200 space-y-1">
                                  {subItem.addExpense.map((addItem, addIdx) => (
                                    <div
                                      key={addIdx}
                                      className="text-gray-500 text-xs md:text-sm"
                                    >
                                      {addItem.description} –{" "}
                                      <FaRupeeSign className="inline" />{" "}
                                      {addItem.amount?.toFixed(2) || "0.00"} –{" "}
                                      {formatDate(addItem.date)}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
