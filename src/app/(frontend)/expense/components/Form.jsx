import { FaPlus, FaTrash, FaRupeeSign, FaAlignJustify } from "react-icons/fa";

export default function FormData({
  form,
  setForm,
  expenseItems,
  setExpenseItems,
  updateExpense,
  addExpense,
  removeSubExpense,
  removeAddExpense,
  handleSubmit,
  isSubmitting,
}) {
  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 p-6 bg-gray-50 rounded-xl shadow-lg"
    >
      {/* ---------------- Account Transactions ---------------- */}
      <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
        <h3 className="text-lg font-bold border-b pb-2">Account Transactions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
          <div>
            <label className="block mb-1 font-medium">Account</label>
            <select
              value={form.accountTransactions?.account || ""}
              required
              onChange={(e) =>
                setForm({
                  ...form,
                  accountTransactions: {
                    ...form.accountTransactions,
                    account: e.target.value,
                  },
                })
              }
              className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select Account</option>
              <option value="accountA">Account A, To Home</option>
              <option value="accountB">Account B, To Me</option>
            </select>
          </div>
        </div>
      </div>

      {/* ---------------- Basic Expense Info ---------------- */}
      <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
        <h3 className="text-lg font-bold border-b pb-2">Expense Details</h3>

        {/* Expense Name */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="px-3 py-2 bg-gray-100 rounded-l-md flex items-center">
            <FaRupeeSign />
          </span>
          <input
            type="text"
            placeholder="Expense Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="flex-1 px-3 py-2 border rounded-r-md focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>

        {/* Initial Balance */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="px-3 py-2 bg-gray-100 rounded-l-md flex items-center">
            <FaRupeeSign />
          </span>
          <input
            type="number"
            placeholder="Initial Balance"
            value={form.initialBalance}
            onChange={(e) =>
              setForm({ ...form, initialBalance: e.target.value })
            }
            className="flex-1 px-3 py-2 border rounded-r-md focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>

        {/* Description */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="px-3 py-2 bg-gray-100 rounded-l-md flex items-center">
            <FaAlignJustify />
          </span>
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="flex-1 px-3 py-2 border rounded-r-md focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>
      </div>

      {/* ---------------- Expense Items ---------------- */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold">Expense Items</h3>

        {expenseItems.map((item, index) => (
          <div
            key={item.id}
            className="bg-white p-4 rounded-lg shadow-sm space-y-3 border-l-4 border-blue-400"
          >
            {/* Main Expense Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <input
                type="number"
                placeholder="Amount"
                value={item.amount}
                onChange={(e) =>
                  updateExpense("main", item.id, "", "", "amount", e.target.value)
                }
                className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                required
              />
              <input
                type="date"
                value={item.date}
                onChange={(e) =>
                  updateExpense("main", item.id, "", "", "date", e.target.value)
                }
                className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                required
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) =>
                    updateExpense(
                      "main",
                      item.id,
                      "",
                      "",
                      "description",
                      e.target.value
                    )
                  }
                  className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setExpenseItems(expenseItems.filter((_, i) => i !== index))
                  }
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  <FaTrash />
                </button>
              </div>
            </div>

            {/* Sub Expenses */}
            {item.subexpense?.map((sub, subIndex) => (
              <div
                key={sub.id}
                className="ml-4 pl-4 border-l-2 border-gray-300 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <input
                    type="number"
                    placeholder="Sub Amount"
                    value={sub.amount}
                    onChange={(e) =>
                      updateExpense("sub", item.id, sub.id, "", "amount", e.target.value)
                    }
                    className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                    required
                  />
                  <input
                    type="date"
                    value={sub.date}
                    onChange={(e) =>
                      updateExpense("sub", item.id, sub.id, "", "date", e.target.value)
                    }
                    className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                    required
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Sub Description"
                      value={sub.description}
                      onChange={(e) =>
                        updateExpense(
                          "sub",
                          item.id,
                          sub.id,
                          "",
                          "description",
                          e.target.value
                        )
                      }
                      className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => removeSubExpense(item.id, subIndex)}
                      className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>

                {/* Additional Expenses inside Sub */}
                {sub.addExpense?.map((add, addIndex) => (
                  <div
                    key={add.id}
                    className="ml-4 pl-4 border-l-2 border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center"
                  >
                    <input
                      type="number"
                      placeholder="Additional Amount"
                      value={add.amount}
                      onChange={(e) =>
                        updateExpense("add", item.id, sub.id, add.id, "amount", e.target.value)
                      }
                      className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                      required
                    />
                    <input
                      type="date"
                      value={add.date}
                      onChange={(e) =>
                        updateExpense("add", item.id, sub.id, add.id, "date", e.target.value)
                      }
                      className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                      required
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Additional Description"
                        value={add.description}
                        onChange={(e) =>
                          updateExpense(
                            "add",
                            item.id,
                            sub.id,
                            add.id,
                            "description",
                            e.target.value
                          )
                        }
                        className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => removeAddExpense(item.id, sub.id, addIndex)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addExpense("add", item.id, sub.id)}
                  className="text-blue-600 text-sm mt-2 flex items-center gap-1"
                >
                  <FaPlus /> Add Additional Expense
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addExpense("sub", item.id, "")}
              className="text-blue-600 text-sm mt-2 flex items-center gap-1"
            >
              <FaPlus /> Add Sub Expense
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => addExpense("main", "", "")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1"
        >
          <FaPlus /> Add Main Expense
        </button>
      </div>

      {/* ---------------- Submit Button ---------------- */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
      >
        {isSubmitting ? "Saving..." : "Save Expense"}
      </button>
    </form>
  );
}
