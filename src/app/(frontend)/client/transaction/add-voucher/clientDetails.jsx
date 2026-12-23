'use client';

import React, { useMemo } from 'react';
import Select from 'react-select';
import { FaUser } from 'react-icons/fa';

const ClientDetails = ({ clients = [], loadingClients, handleFormChange, form }) => {
  const selectedId = form?.clientName != null && form?.clientName !== '' ? String(form.clientName) : '';

  const selectedClient = useMemo(
    () => (selectedId ? clients.find((c) => String(c.id) === selectedId) || null : null),
    [clients, selectedId],
  );

  const formattedClients = useMemo(
    () =>
      clients.map((client) => ({
        value: String(client.id),
        label: [
          client.clientName,
          [client.near_village, client.tehsil, client.district, client.state]
            .filter(Boolean)
            .join(', '),
        ]
          .filter(Boolean)
          .join(' — '),
      })),
    [clients],
  );

  const selectedOption = useMemo(
    () => (selectedId ? formattedClients.find((opt) => String(opt.value) === selectedId) || null : null),
    [formattedClients, selectedId],
  );

  const handleSelectChange = (option) => {
    handleFormChange({
      target: { name: 'clientName', value: option ? String(option.value) : '' },
    });
  };

  const detailItems = selectedClient
    ? [
        ['Name', selectedClient.clientName],
        ['Mobile', selectedClient.clientMobile],
        ['Village', selectedClient.near_village],
        ['Tehsil', selectedClient.tehsil],
        ['District', selectedClient.district],
        ['State', selectedClient.state],
        ['Country', selectedClient.country],
        ['Query Lic.', selectedClient.query_license],
        ['Mining Lic.', selectedClient.mining_license],
        [
          'Created',
          selectedClient.clientCreatedAt
            ? new Date(selectedClient.clientCreatedAt).toLocaleDateString('en-IN')
            : null,
        ],
      ]
    : [];

  return (
    <div className="ui-card overflow-hidden mb-3.5 sm:mb-4">
      <div className="flex items-center gap-2 bg-amber-400 px-3.5 py-2.5 sm:px-4 sm:py-3 text-slate-950">
        <FaUser className="w-3.5 h-3.5 shrink-0" />
        <h5 className="text-sm sm:text-base font-bold m-0">Client Details</h5>
      </div>

      <div className="p-3 sm:p-4">
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          Client Name <span className="text-red-500">*</span>
        </label>

        {loadingClients ? (
          <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
            Loading clients...
          </div>
        ) : (
          <Select
            options={formattedClients}
            value={selectedOption}
            onChange={handleSelectChange}
            isClearable
            isSearchable
            menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
            styles={{
              menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              control: (base, state) => ({
                ...base,
                borderRadius: '0.75rem',
                borderColor: state.isFocused ? '#0f172a' : '#e2e8f0',
                boxShadow: state.isFocused ? '0 0 0 3px rgba(15, 23, 42, 0.08)' : 'none',
                minHeight: '40px',
                fontSize: '0.85rem',
              }),
              option: (base, state) => ({
                ...base,
                fontSize: '0.82rem',
                padding: '9px 12px',
                backgroundColor: state.isSelected
                  ? '#0f172a'
                  : state.isFocused
                  ? '#f1f5f9'
                  : '#ffffff',
                color: state.isSelected ? '#ffffff' : '#0f172a',
              }),
              placeholder: (base) => ({ ...base, color: '#94a3b8' }),
            }}
            placeholder="Select or search client..."
          />
        )}

        {/* Selected Client Summary */}
        <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 m-0 mb-2">
            Selected Client Details
          </p>

          {selectedClient ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2 text-xs">
              {detailItems.map(([label, val]) => (
                <div key={label} className="min-w-0">
                  <span className="block text-[10px] font-semibold text-slate-400">{label}</span>
                  <span className="block font-semibold text-slate-800 truncate capitalize">
                    {val || '—'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 m-0">
              Tap the dropdown above to choose a client.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;
