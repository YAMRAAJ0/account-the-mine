import { FaTimes } from "react-icons/fa";
import { formatDate, formatTime } from "../../components/dateformate";

export default function ExpenseDetails({ showModal, setShowModal, selectedExpense }) {
  if (!showModal || !selectedExpense) return null;

  const initialAmt = Number(selectedExpense.initialBalanceAmount) || 0;
  const computedUsed = (selectedExpense.addExpenseItems || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const totalUsed =
    selectedExpense.totalExpense !== undefined && selectedExpense.totalExpense !== null
      ? Number(selectedExpense.totalExpense)
      : computedUsed;
  const remainingAmt =
    selectedExpense.remainingAmount !== undefined && selectedExpense.remainingAmount !== null
      ? Number(selectedExpense.remainingAmount)
      : initialAmt - totalUsed;

  return (
    <div
      className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
      onClick={() => setShowModal(false)}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3.5 py-2.5 shrink-0">
          <h2 className="text-sm sm:text-base font-bold m-0 truncate">Expense Details</h2>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition shrink-0"
          >
            <FaTimes className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3 overflow-y-auto space-y-2.5 bg-slate-50">
          {/* Identity Card */}
          <div className="rounded-xl bg-white border border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 truncate">
                  {selectedExpense.nameOfExpense || "N/A"}
                </p>
                <p className="text-[11px] text-slate-400 m-0 mt-0.5 truncate">
                  Updated {formatDate(selectedExpense.expenseUpdatedAt)}
                  <span className="hidden sm:inline"> · {formatTime(selectedExpense.expenseUpdatedAt)}</span>
                </p>
              </div>
              {selectedExpense.accountTransactions?.account && (
                <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                  {selectedExpense.accountTransactions.account}
                </span>
              )}
            </div>
            {selectedExpense.description && (
              <p className="mt-2 mb-0 text-xs text-slate-600 rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5">
                {selectedExpense.description}
              </p>
            )}
          </div>

          {/* 3-Column KPI Row */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2">
              <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Initial</p>
              <p className="text-xs sm:text-sm font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                ₹{initialAmt.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2">
              <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Used</p>
              <p className="text-xs sm:text-sm font-extrabold text-rose-700 mt-0.5 mb-0 truncate">
                ₹{totalUsed.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2">
              <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
              <p className="text-xs sm:text-sm font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
                ₹{remainingAmt.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Expense Items Tree */}
          {selectedExpense.addExpenseItems?.length > 0 && (
            <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
                Expense Items ({selectedExpense.addExpenseItems.length})
              </div>
              <div className="p-2.5 space-y-2">
                {selectedExpense.addExpenseItems.map((mainItem, mainIdx) => (
                  <div key={mainIdx} className="rounded-lg border border-slate-200 border-l-4 border-l-indigo-500 bg-slate-50 p-2 space-y-1.5">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 m-0 truncate">{mainItem.description || "Item"}</p>
                        <p className="text-[10px] text-slate-400 m-0">{formatDate(mainItem.date)}</p>
                      </div>
                      <span className="font-extrabold text-rose-700 shrink-0">
                        ₹{Number(mainItem.amount || 0).toFixed(2)}
                      </span>
                    </div>

                    {mainItem.subexpense?.length > 0 && (
                      <div className="pl-2 border-l-2 border-indigo-200 space-y-1.5">
                        {mainItem.subexpense.map((subItem, subIdx) => (
                          <div key={subIdx} className="rounded-md bg-white border border-slate-200/80 p-1.5 space-y-1">
                            <div className="flex items-start justify-between gap-2 text-[11px]">
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-700 m-0 truncate">{subItem.description || "Sub"}</p>
                                <p className="text-[10px] text-slate-400 m-0">{formatDate(subItem.date)}</p>
                              </div>
                              <span className="font-bold text-slate-700 shrink-0">
                                ₹{Number(subItem.amount || 0).toFixed(2)}
                              </span>
                            </div>

                            {subItem.addExpense?.length > 0 && (
                              <div className="pl-2 border-l-2 border-slate-200 space-y-1">
                                {subItem.addExpense.map((addItem, addIdx) => (
                                  <div key={addIdx} className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                                    <span className="truncate">{addItem.description} · {formatDate(addItem.date)}</span>
                                    <span className="font-semibold text-slate-600 shrink-0">
                                      ₹{Number(addItem.amount || 0).toFixed(2)}
                                    </span>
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
      </div>
    </div>
  );
}
