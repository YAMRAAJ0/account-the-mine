"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FaEye, FaSearch, FaClipboard, FaAngleLeft, FaAngleRight } from "react-icons/fa";
import { DeleteComponent, EditComponent, ViewComponent, AddComponent } from "../../components/button";
import { formatDate, formatTime } from "../../components/dateformate";

const ViewClientAccount = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [allAccounts, setAllAccounts] = useState([]);
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accountToConfirmDelete, setAccountToConfirmDelete] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserRole(parsed.role);
        if (!["admin", "manager", "staff"].includes(parsed.role)) {
          setError("You do not have permission. Redirecting...");
          setTimeout(() => {
            localStorage.clear();
            router.push("/api/logout");
          }, 1500);
        }
      } catch {
        setError("Login again.");
      }
    } else {
      setUserRole("unauthorized");
    }
  }, []);

  useEffect(() => {
    const fetchAccounts = async () => {
      if (["admin", "manager", "staff"].includes(userRole)) {
        setLoading(true);
        try {
          const res = await axios.get("/api/client-accounts?limit=10000");
          setAllAccounts(res.data.docs);
          setFilteredAccounts(res.data.docs);
        } catch {
          setError("Failed to fetch client accounts.");
        } finally {
          setLoading(false);
        }
      }
    };
    fetchAccounts();
  }, [userRole]);

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
    setCurrentPage(1);
    setFilteredAccounts(allAccounts.filter((acc) =>
      acc.clientName?.toLowerCase().includes(value)
    ));
  };

  const deleteAccount = async (id) => {
    try {
      await axios.delete(`/api/client-accounts/${id}`);
      const updated = allAccounts.filter((acc) => acc.id !== id);
      setAllAccounts(updated);
      setFilteredAccounts(updated.filter((acc) =>
        acc.clientName?.toLowerCase().includes(searchTerm)
      ));
      setMessage("Account deleted successfully.");
    } catch {
      setMessage("Failed to delete account.");
    } finally {
      setAccountToConfirmDelete(null);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const confirmDelete = (acc) => {
    setAccountToConfirmDelete(acc);
    setMessage(`Are you sure you want to delete "${acc.clientName}"?`);
  };

  const cancelDelete = () => {
    setAccountToConfirmDelete(null);
    setMessage("");
  };

  const handleView = (acc) => {
    setSelectedAccount(acc);
    setShowModal(true);
  };

  const currentItems = filteredAccounts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);

  const renderPagination = () => {
    let pages = [];
    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 flex items-center gap-1"
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          <FaAngleLeft /> Prev
        </button>
      );
    }
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(
          <button
            key={i}
            className={`px-3 py-1 rounded ${i === currentPage ? "bg-gray-800 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
            onClick={() => setCurrentPage(i)}
          >
            {i}
          </button>
        );
      }
    }
    if (currentPage < totalPages) {
      pages.push(
        <button
          key="next"
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 flex items-center gap-1"
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          Next <FaAngleRight />
        </button>
      );
    }
    return <div className="flex flex-wrap gap-2 justify-center my-3">{pages}</div>;
  };

  if (loading || userRole === null) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin border-t-2 border-gray-900 rounded-full w-6 h-6"></div>
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  if (!["admin", "manager", "staff"].includes(userRole)) {
    return (
      <div className="text-center mt-5 text-red-600 font-bold flex items-center justify-center gap-2">
        <FaClipboard /> {error}
      </div>
    );
  }

  return (
    <div className="pt-20 px-4">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4">
        <h4 className="flex items-center gap-2 font-bold text-lg">
          <FaClipboard /> View All Client's Accounts
        </h4>
        <div className="flex items-center border rounded w-full md:w-1/3">
          <FaSearch className="mx-2 text-gray-500" />
          <input
            type="text"
            className="flex-1 p-2 outline-none"
            placeholder="Search by Name, Mobile, License"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <AddComponent router={router} route="/client/account/add" title="Add Client"/>
      </div>

      {/* Alerts */}
      {message && (
        <div className={`p-3 rounded mb-4 ${accountToConfirmDelete ? "bg-yellow-100 text-yellow-800" :
          message.includes("success") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="font-bold">{message}</p>
            {accountToConfirmDelete && (
              <div className="flex gap-2">
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded"
                  onClick={() => deleteAccount(accountToConfirmDelete.id)}
                >
                  Confirm
                </button>
                <button
                  className="border border-gray-400 px-3 py-1 rounded"
                  onClick={cancelDelete}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border text-center">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Query License</th>
              <th>Village</th>
              <th>Date</th>
              <th>Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length > 0 ? (
              currentItems.map((acc, i) => (
                <tr key={acc.id} className="border-t">
                  <td className="px-2 pt-1">{(currentPage - 1) * itemsPerPage + i + 1}</td>
                  <td className="px-2 pt-1">{acc.clientName}</td>
                  <td className="px-2 pt-1">{acc.clientMobile}</td>
                  <td className="px-2 pt-1">{acc.query_license}</td>
                  <td className="px-2 pt-1">{acc.near_village}</td>
                  <td className="px-2 pt-1">{formatDate(acc.clientCreatedAt)}</td>
                  <td className="px-2 pt-1">{formatTime(acc.clientCreatedAt)}</td>
                  <td>
                    <div className="flex justify-center gap-2">
                      <button
                        className="border px-2 py-1 rounded text-blue-600"
                        onClick={() => handleView(acc)}
                      >
                        <FaEye />
                      </button>
                      <EditComponent router={router} route="/client/account/edit" id={acc.id} />
                      <DeleteComponent confirmDelete={confirmDelete} transaction={acc} />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-gray-500 font-bold py-4">
                  No results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {renderPagination()}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4">
          <div className="bg-white rounded shadow-lg w-full max-w-3xl p-6 relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
              onClick={() => setShowModal(false)}
            >
              ✕
            </button>
            <h2 className="text-lg font-bold mb-4">Client Account Details</h2>
            {selectedAccount && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <p><strong>Name:</strong> {selectedAccount.clientName}</p>
                <p><strong>Mobile:</strong> {selectedAccount.clientMobile}</p>
                <p><strong>Query License:</strong> {selectedAccount.query_license}</p>
                <p><strong>Mining License:</strong> {selectedAccount.mining_license || "NA"}</p>
                <p><strong>Village:</strong> {selectedAccount.near_village}</p>
                <p><strong>Tehsil:</strong> {selectedAccount.tehsil || "NA"}</p>
                <p><strong>District:</strong> {selectedAccount.district || "NA"}</p>
                <p><strong>State:</strong> {selectedAccount.state || "NA"}</p>
                <p><strong>Country:</strong> {selectedAccount.country || "NA"}</p>
                <p className="md:col-span-2">
                  <strong>Created At:</strong> {formatDate(selectedAccount.clientCreatedAt)} {formatTime(selectedAccount.clientCreatedAt)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewClientAccount;
