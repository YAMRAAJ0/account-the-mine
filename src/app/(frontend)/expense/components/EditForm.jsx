"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { FaTrash, FaPlus, FaSave, FaArrowLeft } from "react-icons/fa";

const inputCls =
  "w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500";
const labelCls = "block text-xs font-semibold text-slate-600 mb-1";
const subLabelCls = "block text-[11px] font-semibold text-slate-500 mb-1";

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
  const router = useRouter();

  const totalUsed = (expenseItems || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const remaining = (Number(initialBalance) || 0) - totalUsed;

  return (
    <form onSubmit={(e) => { e.preventDefault(); saveChanges(); }} className="space-y-3.5">
      {/* Account & Expense Details */}
      <div className="ui-card p-3 sm:p-4 space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 m-0">
          Expense Details
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Account</label>
            <select
              value={account || ""}
              onChange={(e) => setAccount(e.target.value)}
              className={inputCls}
            >
              <option value="">-- Select Account --</option>
              <option value="accountA">Account A — To Home</option>
              <option value="accountB">Account B — To Me</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Expense Name</label>
            <input
              type="text"
              className={`${inputCls} bg-slate-50 text-slate-600`}
              value={expense?.nameOfExpense || "N/A"}
              readOnly
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Initial Balance (₹)</label>
            <input
              type="number"
              className={inputCls}
              placeholder="0"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <input
              type="text"
              className={inputCls}
              placeholder="Short note..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 3-Column Live Summary */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="ui-stat-card py-2 px-1.5">
          <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Initial</p>
          <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">₹{(Number(initialBalance) || 0).toFixed(2)}</p>
        </div>
        <div className="ui-stat-card py-2 px-1.5">
          <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Used</p>
          <p className="text-xs sm:text-base font-extrabold text-rose-700 mt-0.5 mb-0 truncate">₹{totalUsed.toFixed(2)}</p>
        </div>
        <div className="ui-stat-card py-2 px-1.5">
          <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Left</p>
          <p className="text-xs sm:text-base font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">₹{remaining.toFixed(2)}</p>
        </div>
      </div>

      {/* Expense Items */}
      <div className="ui-card overflow-hidden">
        <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white">
          <span className="text-sm font-bold truncate">Expense Items</span>
          <button
            type="button"
            onClick={() => addExpense("main", "", "")}
            className="inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
          >
            <FaPlus className="w-2.5 h-2.5" /> Add Item
          </button>
        </div>

        <div className="p-2.5 sm:p-3 space-y-2.5">
          {expenseItems.map((item, index) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-500 bg-slate-50 p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500">Item #{index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeExpenseItem(index)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600"
                  title="Remove item"
                >
                  <FaTrash className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={subLabelCls}>Amount (₹)</label>
                  <input
                    type="number"
                    className={inputCls}
                    placeholder="0"
                    value={item.amount}
                    onChange={(e) => updateExpense("main", item.id, "", "", "amount", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={subLabelCls}>Date</label>
                  <input
                    type="date"
                    className={inputCls}
                    value={item.date ? new Date(item.date).toISOString().split("T")[0] : ""}
                    onChange={(e) => updateExpense("main", item.id, "", "", "date", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={subLabelCls}>Description</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) => updateExpense("main", item.id, "", "", "description", e.target.value)}
                  required
                />
              </div>

              {/* Sub Expenses */}
              {item.subexpense?.length > 0 && (
                <div className="pl-2.5 border-l-2 border-indigo-200 space-y-2 pt-1">
                  {item.subexpense.map((sub, subIndex) => (
                    <div key={sub.id} className="rounded-lg bg-white border border-slate-200 p-2 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase text-indigo-600">Sub #{subIndex + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeSubExpense(item.id, subIndex)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-rose-50 text-rose-600"
                        >
                          <FaTrash className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="number"
                          placeholder="Sub ₹"
                          className={inputCls}
                          value={sub.amount}
                          onChange={(e) => updateExpense("sub", item.id, sub.id, "", "amount", e.target.value)}
                          required
                        />
                        <input
                          type="date"
                          className={inputCls}
                          value={sub.date ? new Date(sub.date).toISOString().split("T")[0] : ""}
                          onChange={(e) => updateExpense("sub", item.id, sub.id, "", "date", e.target.value)}
                          required
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Sub description"
                        className={inputCls}
                        value={sub.description}
                        onChange={(e) => updateExpense("sub", item.id, sub.id, "", "description", e.target.value)}
                        required
                      />

                      {/* Additional Expenses */}
                      {sub.addExpense?.length > 0 && (
                        <div className="pl-2 border-l-2 border-slate-200 space-y-1.5">
                          {sub.addExpense.map((add, addIndex) => (
                            <div key={add.id} className="rounded-md bg-slate-50 border border-slate-200/80 p-1.5 space-y-1.5">
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="number"
                                  placeholder="Add ₹"
                                  className={inputCls}
                                  value={add.amount}
                                  onChange={(e) => updateExpense("add", item.id, sub.id, add.id, "amount", e.target.value)}
                                  required
                                />
                                <input
                                  type="date"
                                  className={inputCls}
                                  value={add.date ? new Date(add.date).toISOString().split("T")[0] : ""}
                                  onChange={(e) => updateExpense("add", item.id, sub.id, add.id, "date", e.target.value)}
                                  required
                                />
                              </div>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Additional description"
                                  className={inputCls}
                                  value={add.description}
                                  onChange={(e) => updateExpense("add", item.id, sub.id, add.id, "description", e.target.value)}
                                  required
                                />
                                <button
                                  type="button"
                                  onClick={() => removeAddExpense(item.id, sub.id, addIndex)}
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600"
                                >
                                  <FaTrash className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => addExpense("add", item.id, sub.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        <FaPlus className="w-2.5 h-2.5" /> Add Additional
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => addExpense("sub", item.id, "")}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition"
              >
                <FaPlus className="w-2.5 h-2.5" /> Add Sub Expense
              </button>
            </div>
          ))}

          {expenseItems.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-400">
              No expense items yet. Tap &ldquo;Add Item&rdquo; above.
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => router.push("/expense")}
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-500 hover:bg-slate-600 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
        >
          <FaArrowLeft className="w-3 h-3 shrink-0" /> Go Back
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
        >
          {saving ? (
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          ) : (
            <FaSave className="w-3 h-3 shrink-0" />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
