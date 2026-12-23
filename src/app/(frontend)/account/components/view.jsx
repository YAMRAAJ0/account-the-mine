import React, { memo, useCallback } from 'react';
import { Modal } from 'react-bootstrap';
import { formatDate, formatTime } from '../../components/dateformate';

function ViewDetail({ showModal, setShowModal, selectedExpense }) {
  const handleClose = useCallback(() => setShowModal(false), [setShowModal]);

  const received = Number(selectedExpense?.initialBalanceAmount) || 0;
  const computedUsed = (selectedExpense?.addExpenseItems || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );
  const used =
    selectedExpense?.totalExpense !== undefined && selectedExpense?.totalExpense !== null
      ? Number(selectedExpense.totalExpense)
      : computedUsed;
  const remaining =
    selectedExpense?.remainingAmount !== undefined && selectedExpense?.remainingAmount !== null
      ? Number(selectedExpense.remainingAmount)
      : received - used;

  return (
    <Modal show={showModal} onHide={handleClose} centered size="lg" scrollable>
      <Modal.Header closeButton closeVariant="white" className="bg-slate-900 text-white border-0 py-2.5 px-3.5">
        <Modal.Title className="text-sm sm:text-base font-bold truncate">Cash Management Details</Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-3 bg-slate-50">
        {selectedExpense && (
          <div className="space-y-2.5">
            {/* Identity Card */}
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 truncate capitalize">
                    {selectedExpense.nameOfAccount || 'N/A'}
                  </p>
                  <p className="text-[11px] text-slate-400 m-0 mt-0.5 truncate">
                    Updated {formatDate(selectedExpense.expenseUpdatedAt)}
                    <span className="hidden sm:inline"> · {formatTime(selectedExpense.expenseUpdatedAt)}</span>
                  </p>
                </div>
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
                <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Received</p>
                <p className="text-xs sm:text-sm font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                  ₹{received.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-2">
                <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Used</p>
                <p className="text-xs sm:text-sm font-extrabold text-rose-700 mt-0.5 mb-0 truncate">
                  ₹{used.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2">
                <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
                <p className="text-xs sm:text-sm font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
                  ₹{remaining.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Cash Items Tree */}
            {selectedExpense.addExpenseItems?.length > 0 && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
                  Cash Management Items ({selectedExpense.addExpenseItems.length})
                </div>
                <div className="p-2.5 space-y-2">
                  {selectedExpense.addExpenseItems.map((mainItem, mainIdx) => (
                    <div
                      key={mainItem.id || mainIdx}
                      className="rounded-lg border border-slate-200 border-l-4 border-l-amber-500 bg-slate-50 p-2 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 m-0 truncate capitalize">{mainItem.description || 'Item'}</p>
                          <p className="text-[10px] text-slate-400 m-0">{formatDate(mainItem.date)}</p>
                        </div>
                        <span className="font-extrabold text-rose-700 shrink-0">
                          ₹{Number(mainItem.amount || 0).toFixed(2)}
                        </span>
                      </div>

                      {mainItem.subexpense?.length > 0 && (
                        <div className="pl-2 border-l-2 border-indigo-200 space-y-1.5">
                          {mainItem.subexpense.map((subItem, subIdx) => (
                            <div key={subItem.id || subIdx} className="rounded-md bg-white border border-slate-200/80 p-1.5 space-y-1">
                              <div className="flex items-start justify-between gap-2 text-[11px]">
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-700 m-0 truncate capitalize">{subItem.description || 'Sub'}</p>
                                  <p className="text-[10px] text-slate-400 m-0">{formatDate(subItem.date)}</p>
                                </div>
                                <span className="font-bold text-slate-700 shrink-0">
                                  ₹{Number(subItem.amount || 0).toFixed(2)}
                                </span>
                              </div>

                              {subItem.addExpense?.length > 0 && (
                                <div className="pl-2 border-l-2 border-slate-200 space-y-1">
                                  {subItem.addExpense.map((addItem, addIdx) => (
                                    <div key={addItem.id || addIdx} className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                                      <span className="truncate capitalize">{addItem.description} · {formatDate(addItem.date)}</span>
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
        )}
      </Modal.Body>
    </Modal>
  );
}

export default memo(ViewDetail);
