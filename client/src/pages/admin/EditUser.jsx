import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const EditUser = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { axios } = useAppContext();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'active'
  });

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/user/${userId}`);
      if (data.success) {
        setUserData({
          name: data.user.name || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          status: data.user.status || 'active'
        });
      } else {
        toast.error('User not found');
        navigate('/admin/all-users');
      }
    } catch (error) {
      toast.error('Failed to fetch user data');
      navigate('/admin/all-users');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userData.name.trim() || !userData.email.trim()) {
      return toast.error('Name and email are required');
    }

    setSaving(true);
    try {
      const { data } = await axios.put(`/api/user/admin/update/${userId}`, userData);
      if (data.success) {
        toast.success('User updated successfully');
        navigate('/admin/all-users');
      } else {
        toast.error(data.message || 'Failed to update user');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!window.confirm(`Are you sure you want to ${userData.status === 'active' ? 'deactivate' : 'activate'} this user?`)) {
      return;
    }

    setToggling(true);
    try {
      const { data } = await axios.put(`/api/user/admin/toggle-status/${userId}`);
      if (data.success) {
        toast.success(data.message);
        setUserData(prev => ({ ...prev, status: data.status }));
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
          <p className='text-gray-600'>Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex-1 h-[95vh] overflow-y-auto p-4 md:p-10'>
      <div className='max-w-3xl mx-auto'>
        {}
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-gray-800'>Edit User</h1>
            <p className='text-gray-600 text-sm mt-1'>Update user information</p>
          </div>
          <button
            onClick={() => navigate('/admin/all-users')}
            className='px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium'
          >
            Back to Users
          </button>
        </div>

        {}
        <form onSubmit={handleSubmit} className='bg-white rounded-lg border border-gray-200 p-6 space-y-6'>
          {}
          <div>
            <label htmlFor='name' className='block text-sm font-semibold text-gray-800 mb-2'>
              Name <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              id='name'
              name='name'
              value={userData.name}
              onChange={handleChange}
              required
              className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
              placeholder='Enter user name'
            />
          </div>

          {}
          <div>
            <label htmlFor='email' className='block text-sm font-semibold text-gray-800 mb-2'>
              Email <span className='text-red-500'>*</span>
            </label>
            <input
              type='email'
              id='email'
              name='email'
              value={userData.email}
              onChange={handleChange}
              required
              className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
              placeholder='Enter email address'
            />
          </div>

          {}
          <div>
            <label htmlFor='phone' className='block text-sm font-semibold text-gray-800 mb-2'>
              Phone Number
            </label>
            <input
              type='tel'
              id='phone'
              name='phone'
              value={userData.phone}
              onChange={handleChange}
              className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary'
              placeholder='Enter phone number'
            />
          </div>

          {}
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <p className='text-sm text-blue-800'>
              <strong>Note:</strong> Changes will be synced to the user's account immediately. The user will be able to see the updated information in their profile.
            </p>
          </div>

          {}
          <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
            <div className='flex items-center justify-between'>
              <div>
                <h3 className='text-sm font-semibold text-gray-800 mb-1'>Account Status</h3>
                <p className='text-sm text-gray-600'>
                  Current status: <span className={`font-semibold ${userData.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                    {userData.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
              <button
                type='button'
                onClick={handleToggleStatus}
                disabled={toggling}
                className={`px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                  userData.status === 'active'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {toggling ? 'Processing...' : userData.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
            </div>
            {userData.status === 'inactive' && (
              <p className='text-xs text-red-600 mt-2'>
                This user cannot login while their account is deactivated.
              </p>
            )}
          </div>

          {}
          <div className='flex gap-3 pt-4'>
            <button
              type='button'
              onClick={() => navigate('/admin/all-users')}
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

export default EditUser;
