import { formatDate, formatTime } from "../../components/dateformate";
import { FaRupeeSign, FaEye } from "react-icons/fa";
import { DeleteComponent, EditComponent } from "../../components/button";
import { MdFactCheck } from "react-icons/md";
export default function Table({
  currentItems,
  confirmDelete,
  router,
  currentPage,
  itemsPerPage,
  handleView,
  handleCheckedChange,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border border-gray-300 text-center text-sm shadow-md rounded-lg">
        {/* Header */}
        <thead className="bg-gray-900 text-white">
          <tr>
            <th className="border border-gray-300 px-3 py-2"><MdFactCheck className="w-6 h-6" /></th>
            <th className="border border-gray-300 px-3 py-2">S.No</th>
            <th className="border border-gray-300 px-3 py-2">Name of Expense</th>
            <th className="border border-gray-300 px-3 py-2">Date of creation</th>
            <th className="border border-gray-300 px-3 py-2">Time of creation</th>
            <th className="border border-gray-300 px-3 py-2">Initial Amount</th>
            <th className="border border-gray-300 px-3 py-2">Total Expense</th>
            <th className="border border-gray-300 px-3 py-2">Remaining Amount</th>
            <th className="border border-gray-300 px-3 py-2">Account</th>
            <th className="border border-gray-300 px-3 py-2">Actions</th>
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {currentItems.length > 0 ? (
            currentItems.map((expense, index) => {
              const total =
                expense.addExpenseItems?.reduce(
                  (sum, item) => sum + (item.amount || 0),
                  0
                ) || 0;
              const remaining =
                (expense.initialBalanceAmount || 0) - total;

              return (
                <tr
                  key={expense.id}
                  className="even:bg-gray-100 hover:bg-gray-200 transition"
                >
                  <td className="border border-gray-300 px-3 py-2">
                  <input
                      checked={expense.checked}
                      onChange={() => handleCheckedChange(expense)}
                      className="w-6 h-6"
                      type="checkbox"
                    />

                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {expense.nameOfExpense}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {formatDate(expense.expenseCreatedAt)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {formatTime(expense.expenseCreatedAt)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    <div className="flex items-center bg-green-500 px-2 py-1 justify-center gap-1 text-gray-800">
                      <FaRupeeSign />
                      + {expense.initialBalanceAmount?.toFixed(2) || "0.00"}
                    </div>
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    <div className="flex items-center bg-red-500 px-2 py-1 justify-center gap-1 text-gray-800">
                      <FaRupeeSign />
                      - {total.toFixed(2)}
                    </div>
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    <div className="flex items-center bg-blue-500 px-2 py-1 justify-center gap-1 text-gray-800">
                      <FaRupeeSign />
                      + {remaining.toFixed(2)}
                    </div>
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    <div className="flex items-center bg-yellow-500 px-2 py-1 justify-center gap-1 text-gray-800">
                      {expense.accountTransactions?.account}
                    </div>
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    <div className="flex justify-center gap-2">
                      {/* View button */}
                      <button
                        onClick={() => handleView(expense)}
                        className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 transition"
                      >
                        <FaEye />
                      </button>
                      {/* Edit/Delete Components */}
                      <EditComponent
                        router={router}
                        route="/expense/edit"
                        id={expense.id}
                      />
                      <DeleteComponent
                        confirmDelete={confirmDelete}
                        transaction={expense}
                      />
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={8}
                className="text-center text-gray-500 font-semibold py-6"
              >
                No expenses found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
