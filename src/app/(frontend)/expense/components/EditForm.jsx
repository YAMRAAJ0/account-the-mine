"use client";
import React from "react";
import { FaRupeeSign, FaTrash, FaPlus, FaCalendarAlt, FaAlignJustify } from "react-icons/fa";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSave as faSaveIcon } from '@fortawesome/free-solid-svg-icons'
export default function EditForm({
  expense,
  initialBalance,
  description,
  expenseItems,
  saving,
  updateExpense,
  removeExpenseItem,
  removeSubExpense,
  removeAddExpense,
  addExpense,
  saveChanges,
  setInitialBalance,
  setAccount,
  setDescription,
  account,
}) {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      {/* Main Form */}
      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {/* Expense Account */}
    
       
          <div className="space-y-1">
            <label className="block mb-1 font-medium">Account</label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select Account</option>
              <option value="accountA">Account A, To Home</option>
              <option value="accountB">Account B, To Me</option>
            </select>
          </div>
        
        {/* Expense Name */}
        <div className="space-y-1">
          <label className="block font-semibold text-gray-700">Expense Name</label>
          <div className="flex items-center border rounded-md overflow-hidden">
            <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaRupeeSign /></span>
            <input
              type="text"
              className="flex-1 px-3 py-2 focus:outline-none"
              value={expense?.nameOfExpense || "N/A"}
              readOnly
            />
          </div>
        </div>

        {/* Initial Balance */}
        <div className="space-y-1">
          <label className="block font-semibold text-gray-700">Initial Balance</label>
          <div className="flex items-center border rounded-md overflow-hidden">
            <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaRupeeSign /></span>
            <input
              type="number"
              className="flex-1 px-3 py-2 focus:outline-none"
              placeholder="Enter initial balance"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="block font-semibold text-gray-700">Description</label>
          <input
            type="text"
            className="w-full border rounded-md px-3 py-2 focus:outline-none"
            placeholder="Enter description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Expense Items */}
        <h3 className="mt-6 text-lg font-bold">Expense Items</h3>
        <div className="space-y-4 border rounded p-4">
          {expenseItems.map((item, index) => (
            <div key={item.id} className="space-y-2 border-b pb-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                <div className="flex items-center border rounded-md overflow-hidden">
                  <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaRupeeSign /></span>
                  <input
                    type="number"
                    className="flex-1 px-3 py-2 focus:outline-none"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) => updateExpense('main', item.id, '', '', 'amount', e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center border rounded-md overflow-hidden">
                  <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaCalendarAlt /></span>
                  <input
                    type="date"
                    className="flex-1 px-3 py-2 focus:outline-none"
                    value={item.date ? new Date(item.date).toISOString().split("T")[0] : ""}
                    onChange={(e) => updateExpense('main', item.id, '', '', 'date', e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center border rounded-md overflow-hidden">
                  <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaAlignJustify /></span>
                  <input
                    type="text"
                    className="flex-1 px-3 py-2 focus:outline-none"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateExpense('main', item.id, '', '', 'description', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="ml-2 text-red-600 hover:text-red-800"
                    onClick={() => removeExpenseItem(index)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              {/* Sub Expenses */}
              {item.subexpense.map((sub, subIndex) => (
                <div key={sub.id} className="ml-4 border-l-2 pl-4 space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                    <div className="flex items-center border rounded-md overflow-hidden">
                      <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaRupeeSign /></span>
                      <input
                        type="number"
                        placeholder="Sub Amount"
                        className="flex-1 px-3 py-2 focus:outline-none"
                        value={sub.amount}
                        onChange={(e) => updateExpense('sub', item.id, sub.id, '', 'amount', e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex items-center border rounded-md overflow-hidden">
                      <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaCalendarAlt /></span>
                      <input
                        type="date"
                        className="flex-1 px-3 py-2 focus:outline-none"
                        value={sub.date ? new Date(sub.date).toISOString().split("T")[0] : ""}
                        onChange={(e) => updateExpense('sub', item.id, sub.id, '', 'date', e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex items-center border rounded-md overflow-hidden">
                      <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaAlignJustify /></span>
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 focus:outline-none"
                        placeholder="Sub Description"
                        value={sub.description}
                        onChange={(e) => updateExpense('sub', item.id, sub.id, '', 'description', e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="ml-2 text-red-600 hover:text-red-800"
                        onClick={() => removeSubExpense(item.id, subIndex)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  {/* Additional Expenses */}
                  {sub.addExpense.map((add, addIndex) => (
                    <div key={add.id} className="ml-4 border-l-2 pl-4 space-y-2">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                        <div className="flex items-center border rounded-md overflow-hidden">
                          <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaRupeeSign /></span>
                          <input
                            type="number"
                            placeholder="Additional Amount"
                            className="flex-1 px-3 py-2 focus:outline-none"
                            value={add.amount}
                            onChange={(e) => updateExpense('add', item.id, sub.id, add.id, 'amount', e.target.value)}
                            required
                          />
                        </div>
                        <div className="flex items-center border rounded-md overflow-hidden">
                          <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaCalendarAlt /></span>
                          <input
                            type="date"
                            className="flex-1 px-3 py-2 focus:outline-none"
                            value={add.date ? new Date(add.date).toISOString().split("T")[0] : ""}
                            onChange={(e) => updateExpense('add', item.id, sub.id, add.id, 'date', e.target.value)}
                            required
                          />
                        </div>
                        <div className="flex items-center border rounded-md overflow-hidden">
                          <span className="px-3 py-2 bg-gray-100 text-gray-700"><FaAlignJustify /></span>
                          <input
                            type="text"
                            placeholder="Additional Description"
                            className="flex-1 px-3 py-2 focus:outline-none"
                            value={add.description}
                            onChange={(e) => updateExpense('add', item.id, sub.id, add.id, 'description', e.target.value)}
                            required
                          />
                          <button
                            type="button"
                            className="ml-2 text-red-600 hover:text-red-800"
                            onClick={() => removeAddExpense(item.id, sub.id, addIndex)}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="mt-2 ml-4 flex items-center text-blue-600 hover:text-blue-800"
                    onClick={() => addExpense('add', item.id, sub.id)}
                  >
                    <FaPlus className="mr-1" /> Add Additional Expense
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="mt-2 ml-4 flex items-center text-blue-600 hover:text-blue-800"
                onClick={() => addExpense('sub', item.id, '')}
              >
                <FaPlus className="mr-1" /> Add Sub Expense
              </button>
            </div>
          ))}

          <button
            type="button"
            className="mt-3 flex items-center text-blue-600 hover:text-blue-800"
            onClick={() => addExpense('main', '', '')}
          >
            <FaPlus className="mr-1" /> Add Main Expense
          </button>

          <button
            type="button"
            className={`mt-3 flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50`}
            onClick={saveChanges}
            disabled={saving}
          >
            {saving ? (
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            ) : (
              <FontAwesomeIcon icon={faSaveIcon} className="me-2" />
            )}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
