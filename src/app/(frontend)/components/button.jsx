'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FaTrash, FaEye, FaPlus } from 'react-icons/fa';
import { PencilSquare } from 'react-bootstrap-icons';

const useUserRole = () => {
  const [role, setRole] = useState(null);
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        setRole(JSON.parse(user)?.role || null);
      } catch {}
    }
  }, []);
  return role;
};

export const DeleteComponent = memo(function DeleteComponent({ confirmDelete, transaction }) {
  const role = useUserRole();
  const handleClick = useCallback(() => confirmDelete(transaction), [confirmDelete, transaction]);
  if (!role || !(role === 'admin' || role === 'manager')) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Delete"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-150"
    >
      <FaTrash className="w-3.5 h-3.5" />
    </button>
  );
});

export const EditComponent = memo(function EditComponent({ router, route, id }) {
  const role = useUserRole();
  const handleClick = useCallback(() => router.push(`${route}/${id}`), [router, route, id]);
  if (!role || !(role === 'admin' || role === 'manager' || role === 'staff')) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Edit"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white hover:border-amber-500 transition-all duration-150"
    >
      <PencilSquare className="w-3.5 h-3.5" />
    </button>
  );
});

export const ViewComponent = memo(function ViewComponent({ router, route, id }) {
  const role = useUserRole();
  const handleClick = useCallback(() => router.push(`${route}/${id}`), [router, route, id]);
  if (!role || !(role === 'admin' || role === 'manager' || role === 'staff')) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      title="View"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all duration-150"
    >
      <FaEye className="w-3.5 h-3.5" />
    </button>
  );
});

export const AddComponent = memo(function AddComponent({ route, title }) {
  const role = useUserRole();
  if (!role || !(role === 'admin' || role === 'manager' || role === 'staff')) return null;

  return (
    <Link
      href={route}
     
      className="inline-flex w-full md:w-auto items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-white no-underline shadow-sm hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 whitespace-nowrap"
    >
      <FaPlus className="w-3 h-3 text-amber-400" />
      {title}
    </Link>
  );
});
