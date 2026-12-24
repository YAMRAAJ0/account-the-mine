'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FaSave, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import AppLoader from '../../../../components/AppLoader';
import axios from 'axios';

const EditVendorAccount = () => {
  const router = useRouter();
  const params = useParams();
  const vendorId = params.id;

  const [formData, setFormData] = useState({
    vendorName: '',
    vendorMobile: '',
    email: '',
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
            email: response.data.email || '',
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
        router.push('/accounts');
      }, 1500);
    } catch (err) {
      setError('Failed to update vendor. ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <AppLoader label="Loading vendor data..." />;
  }

  if (userRole && !['admin', 'manager', 'staff'].includes(userRole)) {
    return (
      <div className="ui-page">
        <div className="max-w-lg mx-auto text-center bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-semibold">
          <FaExclamationTriangle className="inline-block mr-2" />
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="max-w-3xl mx-auto ui-card p-3.5 sm:p-6">
        <div className="text-center mb-3.5">
          <h4 className="font-extrabold text-base sm:text-lg text-slate-900 m-0">Edit Vendor Account</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Update contact and location details</p>
        </div>

        {error && <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium">{error}</div>}
        {success && <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Vendor Name</label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                required
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Number</label>
              <input
                type="text"
                name="vendorMobile"
                value={formData.vendorMobile}
                onChange={handleChange}
                required
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              placeholder="vendor@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nearby Village</label>
              <input
                type="text"
                name="near_village"
                value={formData.near_village}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Country</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-500 hover:bg-slate-600 text-white px-3 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              <FaArrowLeft className="shrink-0 w-3 h-3" /> Go Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 transition"
            >
              {submitting ? (
                <>
                  <div className="animate-spin border-2 border-white border-t-transparent rounded-full w-3.5 h-3.5"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FaSave className="shrink-0 w-3 h-3" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditVendorAccount;
