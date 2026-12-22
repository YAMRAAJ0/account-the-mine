"use client";
import React, { useEffect, useState } from "react";
import { FaEye, FaSearch, FaClipboard, FaAngleLeft, FaAngleRight } from "react-icons/fa";
import axios from "axios";
import { useRouter } from "next/navigation";
import { DeleteComponent, EditComponent, AddComponent } from "../../components/button";
import { formatDate, formatTime } from "../../components/dateformate";

const ViewVendorAccount = () => {
  const router = useRouter();

  const [userRole, setUserRole] = useState(null);
  const [allVendorAccounts, setAllVendorAccounts] = useState([]);
  const [filteredVendorAccounts, setFilteredVendorAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedVendorAccount, setSelectedVendorAccount] = useState(null);
  const [vendorToConfirmDelete, setVendorToConfirmDelete] = useState(null);
  const [message, setMessage] = useState("");

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserRole(parsed.role);
        if (!["admin", "manager", "staff"].includes(parsed.role)) {
          setError("You do not have permission to access this page. Redirecting...");
          setTimeout(() => {
            localStorage.clear();
            router.push("/api/logout");
          }, 1500);
        } else {
          setLoading(false);
        }
      } catch {
        setError("Login again.");
      }
    }
  }, [router]);

  useEffect(() => {
    if (["admin", "manager", "staff"].includes(userRole)) {
      const fetchVendors = async () => {
        setLoading(true);
        try {
          const response = await axios.get("/api/vendor?limit=10000");
          const data = response.data.docs || [];
          setAllVendorAccounts(data);
          setFilteredVendorAccounts(data);
        } catch {
          setError("Failed to load vendor accounts. Please try again.");
        } finally {
          setLoading(false);
        }
      };
      fetchVendors();
    }
  }, [userRole]);

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
    setCurrentPage(1);
    const filtered = allVendorAccounts.filter(
      (vendor) =>
        vendor.vendorName?.toLowerCase().includes(value) ||
        vendor.vendorMobile?.includes(value) ||
        vendor.query_license?.toLowerCase().includes(value) ||
        vendor.mining_license?.toLowerCase().includes(value)
    );
    setFilteredVendorAccounts(filtered);
  };

  const confirmDelete = (vendor) => {
    setVendorToConfirmDelete(vendor);
    setMessage(`Are you sure you want to delete the account for "${vendor.vendorName}"?`);
  };

  const cancelDelete = () => {
    setVendorToConfirmDelete(null);
    setMessage("");
  };

  const deleteVendorAccount = async (vendorId) => {
    try {
      await axios.delete(`/api/vendor/${vendorId}`);
      const updatedAll = allVendorAccounts.filter((v) => v.id !== vendorId);
      setAllVendorAccounts(updatedAll);
      setFilteredVendorAccounts(updatedAll);
      setMessage("Vendor account deleted successfully.");
    } catch (error) {
      console.error("Error deleting vendor:", error);
      setMessage("Failed to delete vendor account. Please try again.");
    } finally {
      setVendorToConfirmDelete(null);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleView = (vendor) => {
    setSelectedVendorAccount(vendor);
    setShowModal(true);
  };

  const totalPages = Math.ceil(filteredVendorAccounts.length / itemsPerPage);
  const currentVendors = filteredVendorAccounts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderPagination = () => {
    const pages = [];
    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          onClick={() => setCurrentPage(currentPage - 1)}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
        >
          <FaAngleLeft /> Prev
        </button>
      );
    }

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        pages.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`px-3 py-1 rounded ${
              i === currentPage ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"
            }`}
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
          onClick={() => setCurrentPage(currentPage + 1)}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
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
        <div className="animate-spin border-t-2 border-blue-600 border-solid rounded-full w-6 h-6 mr-2"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!["admin", "manager", "staff"].includes(userRole)) {
    return (
      <div className="text-center mt-5 p-4 bg-red-100 text-red-700 rounded">
        <FaClipboard className="inline-block mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="pt-16 px-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
        <h4 className="flex items-center font-bold text-lg">
          <FaClipboard className="mr-2" /> View All Vendor's Accounts
        </h4>
        <div className="flex items-center border rounded overflow-hidden w-full md:w-1/3">
          <span className="px-3 bg-gray-100 border-r">
            <FaSearch />
          </span>
          <input
            type="text"
            placeholder="Search by Name, Mobile, License"
            value={searchTerm}
            onChange={handleSearch}
            className="w-full p-2 outline-none"
          />
        </div>
        <AddComponent title="Add Vendor" router={router} route="/vendor/account/add" />
      </div>

      {/* Alerts */}
      {message && (
        <div
          className={`p-3 rounded shadow mb-4 ${
            vendorToConfirmDelete
              ? "bg-yellow-100 text-yellow-800"
              : message.toLowerCase().includes("success")
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          <p className="font-bold">{message}</p>
          {vendorToConfirmDelete && (
            <div className="flex gap-2 mt-2">
              <button
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                onClick={() => deleteVendorAccount(vendorToConfirmDelete.id)}
              >
                Confirm
              </button>
              <button
                className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
                onClick={cancelDelete}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border rounded">
        <table className="w-full text-center">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-4 py-2">S.No</th>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Mobile</th>
              <th className="px-4 py-2">Nearby Village</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Time</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentVendors.length > 0 ? (
              currentVendors.map((vendor, index) => (
                <tr key={vendor.id} className="border-b">
                  <td className="px-4 py-2">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className="px-4 py-2">{vendor.vendorName || "N/A"}</td>
                  <td className="px-4 py-2">{vendor.vendorMobile || "N/A"}</td>
                  <td className="px-4 py-2">{vendor.near_village || "NA"}</td>
                  <td className="px-4 py-2">{formatDate(vendor.createdAt)}</td>
                  <td className="px-4 py-2">{formatTime(vendor.createdAt)}</td>
                  <td className="px-4 py-2 flex justify-center gap-2">
                    <EditComponent router={router} route="/vendor/account/edit" id={vendor.id} />
                    <button
                      onClick={() => handleView(vendor)}
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                    >
                      <FaEye />
                    </button>
                    <DeleteComponent confirmDelete={confirmDelete} transaction={vendor} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-gray-500 font-bold">
                  No Vendor Accounts Found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {renderPagination()}

      {/* Modal */}
      {showModal && selectedVendorAccount && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4">
          <div className="bg-white rounded shadow-lg max-w-lg w-full p-6">
            <div className="flex justify-between items-center border-b pb-2 mb-4">
              <h3 className="font-bold text-lg">Vendor Account Details</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-black">
                ✕
              </button>
            </div>
            <div className="space-y-2">
              <p><strong>Name:</strong> {selectedVendorAccount.vendorName}</p>
              <p><strong>Mobile:</strong> {selectedVendorAccount.vendorMobile}</p>
              <p><strong>Nearby Village:</strong> {selectedVendorAccount.near_village || "NA"}</p>
              <p><strong>District:</strong> {selectedVendorAccount.district || "NA"}</p>
              <p><strong>State:</strong> {selectedVendorAccount.state || "NA"}</p>
              <p><strong>Country:</strong> {selectedVendorAccount.country || "NA"}</p>
              <p><strong>Created At:</strong> {formatDate(selectedVendorAccount.createdAt)} {formatTime(selectedVendorAccount.createdAt)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewVendorAccount;
