'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FaSave, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const EditVendorAccount = () => {
  const router = useRouter();
  const params = useParams();
  const vendorId = params.id;

  const [formData, setFormData] = useState({
    vendorName: '',
    vendorMobile: '',
    query_license: '',
    mining_license: '',
    near_village: '',
    tehsil: '',
    district: '',
    state: '',
    country: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const { role } = JSON.parse(userData);
      setUserRole(role);
      if (!['admin', 'manager', 'staff'].includes(role)) {
        setError('You do not have permission to access this page. Redirecting...');
        setTimeout(() => {
          localStorage.clear();
          router.push('/api/logout');
        }, 1500);
      }
    } else {
      setError('Authentication required. Redirecting to login...');
      setTimeout(() => router.push('/api/logout'), 1500);
    }
  }, [router]);

  useEffect(() => {
    if (vendorId && ['admin', 'manager', 'staff'].includes(userRole)) {
      const fetchVendorData = async () => {
        setLoading(true);
        try {
          const response = await axios.get(`/api/vendor/${vendorId}`);
          setFormData({
            vendorName: response.data.vendorName || '',
            vendorMobile: response.data.vendorMobile || '',
            query_license: response.data.query_license || '',
            mining_license: response.data.mining_license || '',
            near_village: response.data.near_village || '',
            tehsil: response.data.tehsil || '',
            district: response.data.district || '',
            state: response.data.state || '',
            country: response.data.country || '',
          });
        } catch (err) {
          setError('Failed to fetch vendor data. ' + (err.response?.data?.message || err.message));
        } finally {
          setLoading(false);
        }
      };
      fetchVendorData();
    }
  }, [vendorId, userRole]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await axios.patch(`/api/vendor/${vendorId}`, formData);
      setSuccess('Vendor account updated successfully!');
      setTimeout(() => {
        router.push('/vendor/account');
      }, 1500);
    } catch (err) {
      setError('Failed to update vendor. ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin border-4 border-blue-500 border-t-transparent rounded-full w-8 h-8"></div>
        <p className="mt-2 text-gray-600">Loading Vendor Data...</p>
      </div>
    );
  }

  if (userRole && !['admin', 'manager', 'staff'].includes(userRole)) {
    return (
      <div className="max-w-lg mx-auto mt-10 text-center bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg">
        <FaExclamationTriangle className="inline-block mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="pt-16">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gray-900 text-white text-center py-4 text-xl font-bold">
            Edit Vendor Account
          </div>
          <div className="p-6">
            {error && <div className="mb-4 bg-red-100 text-red-700 p-3 rounded-lg">{error}</div>}
            {success && <div className="mb-4 bg-green-100 text-green-700 p-3 rounded-lg">{success}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold mb-1">Vendor Name</label>
                  <input
                    type="text"
                    name="vendorName"
                    value={formData.vendorName}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Mobile Number</label>
                  <input
                    type="text"
                    name="vendorMobile"
                    value={formData.vendorMobile}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Nearby Village</label>
                <input
                  type="text"
                  name="near_village"
                  value={formData.near_village}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block font-semibold mb-1">District</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-center gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={submitting}
                  className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                >
                  <FaArrowLeft /> Go Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FaSave /> Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditVendorAccount;
