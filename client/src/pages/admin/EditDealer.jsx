import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const EditDealer = () => {
  const { dealerId } = useParams();
  const navigate = useNavigate();
  const { axios } = useAppContext();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [dealerData, setDealerData] = useState({
    companyName: '',
    companyAddress: '',
    gstNumber: '',
    companyEmail: '',
    companyPhone: '',
    email: '',
    serviceArea: 'Old Ahmedabad',
    interestedCategories: [],
    status: 'active'
  });

  const [availableCategories, setAvailableCategories] = useState([]);

  useEffect(() => {
    fetchDealerData();
    fetchCategories();
  }, [dealerId]);

  const fetchDealerData = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/dealer/dealer-profile/${dealerId}`);
      if (data.success) {
        setDealerData({
          companyName: data.dealer.companyName || '',
          companyAddress: data.dealer.companyAddress || '',
          gstNumber: data.dealer.gstNumber || '',
          companyEmail: data.dealer.companyEmail || '',
          companyPhone: data.dealer.companyPhone || '',
          email: data.dealer.email || '',
          serviceArea: data.dealer.serviceArea || 'Old Ahmedabad',
          interestedCategories: data.dealer.interestedCategories || [],
          status: data.dealer.status || 'active'
        });
      } else {
        toast.error('Dealer not found');
        navigate('/admin/all-dealers');
      }
    } catch (error) {
      toast.error('Failed to fetch dealer data');
      navigate('/admin/all-dealers');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get('/api/product/categories');
      if (data.success) {
        setAvailableCategories(data.categories);
      }
    } catch (error) {
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDealerData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryToggle = (category) => {
    setDealerData(prev => ({
      ...prev,
      interestedCategories: prev.interestedCategories.includes(category)
        ? prev.interestedCategories.filter(c => c !== category)
        : [...prev.interestedCategories, category]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!dealerData.companyName.trim() || !dealerData.email.trim() || !dealerData.gstNumber.trim()) {
      return toast.error('Company name, email, and GST number are required');
    }

    if (dealerData.interestedCategories.length === 0) {
      return toast.error('Please select at least one category');
    }

    setSaving(true);
    try {
      const { data } = await axios.put(`/api/dealer/admin/update/${dealerId}`, dealerData);
      if (data.success) {
        toast.success('Dealer updated successfully');
        navigate('/admin/all-dealers');
      } else {
        toast.error(data.message || 'Failed to update dealer');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update dealer');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!window.confirm(`Are you sure you want to ${dealerData.status === 'active' ? 'deactivate' : 'activate'} this dealer?`)) {
      return;
    }

    setToggling(true);
    try {
      const { data } = await axios.put(`/api/dealer/admin/toggle-status/${dealerId}`);
      if (data.success) {
        toast.success(data.message);
        setDealerData(prev => ({ ...prev, status: data.status }));
      } else {
        toast.error(data.message || 'Failed to toggle status');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle status');
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className='flex-1 h-[95vh] flex items-center justify-center'>
        <div className='text-center'>
          <div className='w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
          <p className='text-gray-600'>Loading dealer data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex-1 h-[95vh] overflow-y-auto p-4 md:p-10'>
      <div className='max-w-4xl mx-auto'>
        {}
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-gray-800'>Edit Dealer</h1>
            <p className='text-gray-600 text-sm mt-1'>Update dealer information</p>
          </div>
          <button
            onClick={() => navigate('/admin/all-dealers')}
            className='px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium'
          >
            Back to Dealers
          </button>
        </div>

        {}
        <form onSubmit={handleSubmit} className='bg-white rounded-lg border border-gray-200 p-6 space-y-6'>
          {}
          <div>
            <h2 className='text-xl font-bold text-gray-800 mb-4'>Company Information</h2>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              {}
              <div>
                <label htmlFor='companyName' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Company Name <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  id='companyName'
                  name='companyName'
                  value={dealerData.companyName}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                  placeholder='Enter company name'
                />
              </div>

              {}
              <div>
                <label htmlFor='gstNumber' className='block text-sm font-semibold text-gray-800 mb-2'>
                  GST Number <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  id='gstNumber'
                  name='gstNumber'
                  value={dealerData.gstNumber}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                  placeholder='Enter GST number'
                />
              </div>

              {}
              <div>
                <label htmlFor='companyEmail' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Company Email <span className='text-red-500'>*</span>
                </label>
                <input
                  type='email'
                  id='companyEmail'
                  name='companyEmail'
                  value={dealerData.companyEmail}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                  placeholder='Enter company email'
                />
              </div>

              {}
              <div>
                <label htmlFor='companyPhone' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Company Phone <span className='text-red-500'>*</span>
                </label>
                <input
                  type='tel'
                  id='companyPhone'
                  name='companyPhone'
                  value={dealerData.companyPhone}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                  placeholder='Enter company phone'
                />
              </div>

              {}
              <div className='md:col-span-2'>
                <label htmlFor='companyAddress' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Company Address <span className='text-red-500'>*</span>
                </label>
                <textarea
                  id='companyAddress'
                  name='companyAddress'
                  value={dealerData.companyAddress}
                  onChange={handleChange}
                  required
                  rows='3'
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none'
                  placeholder='Enter company address'
                />
              </div>
            </div>
          </div>

          {}
          <div>
            <h2 className='text-xl font-bold text-gray-800 mb-4'>Account Information</h2>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              {}
              <div>
                <label htmlFor='email' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Login Email <span className='text-red-500'>*</span>
                </label>
                <input
                  type='email'
                  id='email'
                  name='email'
                  value={dealerData.email}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                  placeholder='Enter login email'
                />
              </div>

              {}
              <div>
                <label htmlFor='serviceArea' className='block text-sm font-semibold text-gray-800 mb-2'>
                  Service Area <span className='text-red-500'>*</span>
                </label>
                <select
                  id='serviceArea'
                  name='serviceArea'
                  value={dealerData.serviceArea}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                >
                  <option value='Old Ahmedabad'>Old Ahmedabad</option>
                  <option value='New Ahmedabad'>New Ahmedabad</option>
                </select>
              </div>
            </div>
          </div>

          {}
          <div>
            <h2 className='text-xl font-bold text-gray-800 mb-4'>
              Interested Categories <span className='text-red-500'>*</span>
            </h2>
            <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'>
              {availableCategories.map((category) => (
                <label
                  key={category}
                  className={`flex items-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition ${
                    dealerData.interestedCategories.includes(category)
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type='checkbox'
                    checked={dealerData.interestedCategories.includes(category)}
                    onChange={() => handleCategoryToggle(category)}
                    className='w-4 h-4 text-primary focus:ring-primary'
                  />
                  <span className='text-sm font-medium text-gray-800'>{category}</span>
                </label>
              ))}
            </div>
          </div>

          {}
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <p className='text-sm text-blue-800'>
              <strong>Note:</strong> Changes will be synced to the dealer's account immediately. The dealer will be able to see the updated information in their profile.
            </p>
          </div>

          {}
          <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
            <div className='flex items-center justify-between'>
              <div>
                <h3 className='text-sm font-semibold text-gray-800 mb-1'>Account Status</h3>
                <p className='text-sm text-gray-600'>
                  Current status: <span className={`font-semibold ${dealerData.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                    {dealerData.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
              <button
                type='button'
                onClick={handleToggleStatus}
                disabled={toggling}
                className={`px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                  dealerData.status === 'active'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {toggling ? 'Processing...' : dealerData.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
            </div>
            {dealerData.status === 'inactive' && (
              <p className='text-xs text-red-600 mt-2'>
                This dealer cannot login while their account is deactivated.
              </p>
            )}
          </div>

          {}
          <div className='flex gap-3 pt-4'>
            <button
              type='button'
              onClick={() => navigate('/admin/all-dealers')}
              className='flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={saving}
              className='flex-1 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dull transition disabled:opacity-50 font-medium'
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDealer;
