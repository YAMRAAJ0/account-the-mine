'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaXmark } from "react-icons/fa6";
import locationData from '../../../India-state-city-subDistrict-village.json';

const AddVendorAccount = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    vendorName: '',
    vendorMobile: '',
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
    setStates(locationData.map(item => item.state));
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
      const selected = locationData.find(s => s.state === value);
      const distList = selected?.districts.map(d => d.district) || [];
      setDistricts([...distList, 'Other']);
      setTehsils([]);
      setFormData(prev => ({ ...prev, state: value, district: '' }));
      setIsOtherDistrict(false);
      return;
    }
  
    if (name === 'district') {
      if (value === 'Other') {
        setIsOtherDistrict(true);
        setFormData(prev => ({ ...prev, district: value }));
        setTehsils([]);
      } else {
        const stateData = locationData.find(s => s.state === formData.state);
        const districtData = stateData?.districts.find(d => d.district === value);
        const tehsilList = districtData?.subDistricts.map(t => t.subDistrict) || [];
        setTehsils(tehsilList);
        setFormData(prev => ({ ...prev, district: value }));
        setIsOtherDistrict(false);
      }
      return;
    }
  };

  const resetForm = () => {
    setFormData({
      vendorName: '',
      vendorMobile: '',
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
        setTimeout(() => router.push('/vendor/account'), 1000);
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
    <div className="pt-16 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
        <h4 className="text-center mb-6 font-bold text-lg">Add New Vendor Account</h4>

        {showAlert && (
          <div className={`p-3 mb-4 rounded ${alertType === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {alertMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Vendor Name */}
            <div>
              <label className="block font-semibold mb-1">
                Vendor Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                placeholder="Enter vendor name"
                required
                className="w-full border rounded px-3 py-2"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block font-semibold mb-1">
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
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* State */}
          <div>
            <label className="block font-semibold mb-1">
              State <span className="text-red-500">*</span>
            </label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
              className="w-full border rounded px-3 py-2"
            >
              <option value="">-- Select State --</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block font-semibold mb-1">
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
                  className="flex-1 border rounded px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    setIsOtherDistrict(false);
                    setFormData({ ...formData, district: '', tehsil: '', near_village: '' });
                  }}
                  className="p-2 bg-red-100 rounded hover:bg-red-200"
                >
                  <FaXmark size={20} />
                </button>
              </div>
            ) : (
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full border rounded px-3 py-2"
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
            <input
              type="text"
              name="near_village"
              value={formData.near_village}
              onChange={handleChange}
              placeholder="Other Village"
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-center gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 rounded text-white font-semibold ${isSubmitting ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}
            >
              {isSubmitting ? 'Processing...' : 'Create Vendor Account'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2 rounded bg-gray-300 hover:bg-gray-400 font-semibold"
            >
              Reset Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVendorAccount;
