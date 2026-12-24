'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaXmark } from "react-icons/fa6";

const AddVendorAccount = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    vendorName: '',
    vendorMobile: '',
    email: '',
    query_license: '',
    mining_license: '',
    country: 'India',
    state: '',
    district: '',
    tehsil: '',
    near_village: ''
  });

  const [userRole, setUserRole] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [tehsils, setTehsils] = useState([]);
  const [isOtherDistrict, setIsOtherDistrict] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        const role = parsed.role;
        setUserRole(role);
        if (role !== 'admin' && role !== 'manager' && role !== 'staff') {
          setTimeout(() => {
            localStorage.clear();
            window.location.href = '/api/logout';
          }, 1500);
        }
      } catch (err) {
        console.error('Invalid user data:', err);
      }
    }
    fetch('/api/locations')
      .then((r) => r.json())
      .then((d) => setStates(d.states || []))
      .catch(() => setStates([]));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'vendorName') {
      const titleCase = value
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      setFormData(prev => ({ ...prev, [name]: titleCase }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  
    if (name === 'state') {
      setDistricts([]);
      setTehsils([]);
      setFormData(prev => ({ ...prev, state: value, district: '' }));
      setIsOtherDistrict(false);
      if (value) {
        fetch(`/api/locations?state=${encodeURIComponent(value)}`)
          .then((r) => r.json())
          .then((d) => setDistricts([...(d.districts || []), 'Other']))
          .catch(() => setDistricts(['Other']));
      }
      return;
    }
  
    if (name === 'district') {
      if (value === 'Other') {
        setIsOtherDistrict(true);
        setFormData(prev => ({ ...prev, district: value }));
        setTehsils([]);
      } else {
        setTehsils([]);
        setFormData(prev => ({ ...prev, district: value }));
        setIsOtherDistrict(false);
        if (value && formData.state) {
          fetch(`/api/locations?state=${encodeURIComponent(formData.state)}&district=${encodeURIComponent(value)}`)
            .then((r) => r.json())
            .then((d) => setTehsils(d.tehsils || []))
            .catch(() => setTehsils([]));
        }
      }
      return;
    }
  };

  const resetForm = () => {
    setFormData({
      vendorName: '',
      vendorMobile: '',
      email: '',
      query_license: '',
      mining_license: '',
      country: 'India',
      state: '',
      district: '',
      tehsil: '',
      near_village: ''
    });
    setDistricts([]);
    setTehsils([]);
    setIsOtherDistrict(false);
  };

  const getFormattedDate = () => new Date().toISOString();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/vendor');
      const data = await res.json();

      const duplicate = data?.docs?.some(
        vendor => vendor.vendorName?.toLowerCase() === formData.vendorName.toLowerCase() &&
          vendor.query_license?.toLowerCase() === formData.query_license.toLowerCase() &&
          vendor.near_village?.toLowerCase() === formData.near_village.toLowerCase()
      );

      if (duplicate) {
        setAlertType('error');
        setAlertMessage('This vendor account already exists.');
        setShowAlert(true);
        setIsSubmitting(false);
        setTimeout(() => setShowAlert(false), 3000);
        return;
      }

      const newVendor = {
        ...formData,
        vendorCreatedAt: getFormattedDate(),
        vendorUpdatedAt: getFormattedDate()
      };

      const create = await fetch('/api/vendor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendor)
      });

      if (create.ok) {
        setAlertType('success');
        setAlertMessage('Vendor account created successfully!');
        setShowAlert(true);
        setTimeout(() => router.push('/accounts'), 1000);
      } else {
        throw new Error('Failed to save vendor account.');
      }
    } catch (err) {
      setAlertType('error');
      setAlertMessage(err.message || 'Network error.');
      setShowAlert(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ui-page page-enter">
      <div className="max-w-3xl mx-auto ui-card p-4 sm:p-6">
        <div className="text-center mb-4">
          <h4 className="font-extrabold text-base sm:text-lg text-slate-900 m-0">Add Vendor Account</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Fill in vendor contact and location details</p>
        </div>

        {showAlert && (
          <div className={`p-2.5 mb-3 rounded-xl text-xs sm:text-sm font-medium border ${alertType === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {alertMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Vendor Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Vendor Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                placeholder="Enter vendor name"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="vendorMobile"
                pattern="[0-9]{10}"
                value={formData.vendorMobile}
                onChange={handleChange}
                placeholder="Enter 10-digit number"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="vendor@example.com"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
            />
          </div>

          {/* State */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              State <span className="text-red-500">*</span>
            </label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
            >
              <option value="">-- Select State --</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              District <span className="text-red-500">*</span>
            </label>
            {isOtherDistrict ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  name="district"
                  placeholder="Enter district"
                  required
                  value={formData.district}
                  onChange={handleChange}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => {
                    setIsOtherDistrict(false);
                    setFormData({ ...formData, district: '', tehsil: '', near_village: '' });
                  }}
                  className="p-2 bg-red-50 border border-red-200 text-red-600 rounded-xl hover:bg-red-100 transition"
                >
                  <FaXmark size={18} />
                </button>
              </div>
            ) : (
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
              >
                <option value="">-- Select District --</option>
                {districts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            )}
          </div>

          {/* Village */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Village
            </label>
            <input
              type="text"
              name="near_village"
              value={formData.near_village}
              onChange={handleChange}
              placeholder="Nearby / Other Village"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white transition"
            />
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap transition shadow-sm ${isSubmitting ? 'bg-slate-400' : 'bg-slate-900 hover:bg-slate-800'}`}
            >
              {isSubmitting ? 'Saving...' : 'Create Vendor'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-200 whitespace-nowrap transition"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVendorAccount;
