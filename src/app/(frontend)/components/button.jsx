"use client";

import { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { FaTrash, FaEye, FaPlus } from "react-icons/fa";
import { PencilSquare } from "react-bootstrap-icons";

const useUserRole = () => {
  const [role, setRole] = useState(null);
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        setRole(JSON.parse(user)?.role || null);
      } catch {}
    }
  }, []);
  return role;
};

export const DeleteComponent = ({ confirmDelete, transaction }) => {
  const role = useUserRole();
  if (!role || !(role === "admin" || role === "manager")) return null;

  return (
    <button
      onClick={() => confirmDelete(transaction)}
      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-colors"
    >
      <FaTrash />
    </button>
  );
};

export const EditComponent = ({ router, route, id }) => {
  const role = useUserRole();
  if (!role || !(role === "admin" || role === "manager" || role === "staff"))
    return null;

  return (
    <button
      onClick={() => router.push(`${route}/${id}`)}
      className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded transition-colors"
    >
      <PencilSquare />
    </button>
  );
};

export const ViewComponent = ({ router, route, id }) => {
  const role = useUserRole();
  if (!role || !(role === "admin" || role === "manager" || role === "staff"))
    return null;

  return (
    <button
      onClick={() => router.push(`${route}/${id}`)}
      className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded transition-colors"
    >
      <FaEye />
    </button>
  );
};

export const AddComponent = ({ router, route, title }) => {
  const role = useUserRole();
  const [isLoading, setIsLoading] = useState(false);

  if (!role || !(role === "admin" || role === "manager" || role === "staff")) return null;

  const handleAddClick = async () => {
    setIsLoading(true);
    
    // Small delay so UI can update before navigation
    setTimeout(() => {
      router.push(route);
    }, 500);
  };

  return (
    <button 
      className={`bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full md:w-auto transition-all duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`} 
      onClick={handleAddClick}
      disabled={isLoading}
    >
      {isLoading ? (
        <>
          <Spinner 
            animation="border" 
            role="status" 
            className="me-2" 
            style={{ width: '1rem', height: '1rem' }}
          />
          Loading...
        </>
      ) : (
        title
      )}
    </button>
  );
};
