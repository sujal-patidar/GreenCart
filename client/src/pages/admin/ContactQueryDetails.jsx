import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ContactQueryDetails = () => {
  const { queryId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const [messageLoading, setMessageLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    fetchQueryDetails();
  }, [queryId]);

  const fetchQueryDetails = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/contact/admin/queries/${queryId}`);
      if (data.success) {
        setQuery(data.contact);
      } else {
        toast.error('Query not found');
        navigate('/admin/contact-queries');
      }
    } catch (err) {
      toast.error('Failed to fetch query details');
      navigate('/admin/contact-queries');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === 'In Process') {
      setShowMessageDialog(true);
    } else {
      await updateQueryStatus(newStatus, null);
    }
  };

  const updateQueryStatus = async (newStatus, message) => {
    setStatusLoading(true);
    try {
      const { data } = await axios.put(`/api/contact/admin/queries/${queryId}`, {
        status: newStatus,
        adminMessage: message
      });

      if (data.success) {
        setQuery((prev) => ({
          ...prev,
          status: newStatus,
          adminMessage: message
        }));
        toast.success(`Query marked as '${newStatus}'`);
      }
    } catch (err) {
      toast.error('Failed to update status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!adminMessage.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setMessageLoading(true);
    await updateQueryStatus('In Process', adminMessage);
    setShowMessageDialog(false);
    setAdminMessage('');
    setMessageLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-blue-100 text-blue-800';
      case 'In Process':
        return 'bg-yellow-100 text-yellow-800';
      case 'Completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
          <p className='text-gray-600'>Loading query details...</p>
        </div>
      </div>
    );
  }

  if (!query) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <p className='text-gray-600'>Query not found</p>
      </div>
    );
  }

  return (
    <div className='flex-1 h-[95vh] overflow-y-auto bg-gray-50'>
      <div className='w-full px-6 py-8'>
        {}
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-gray-800'>Contact Query Details</h1>
            <p className='text-gray-600 text-sm mt-1'>Ticket ID: {query.ticketId}</p>
          </div>
          <button
            onClick={() => navigate('/admin/contact-queries')}
            className='px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium'
          >
            Back to Queries
          </button>
        </div>

        {}
        <div className='bg-white rounded-lg border border-gray-200 p-6 mb-6'>
          <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
            <div>
              <p className='text-xs text-gray-500 uppercase font-semibold'>Current Status</p>
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold mt-2 ${getStatusColor(query.status)}`}>
                {query.status}
              </span>
            </div>
            <div className='flex flex-col sm:flex-row gap-2 items-start sm:items-center'>
              <select
                value={query.status}
                disabled={query.status === 'Completed' || statusLoading}
                onChange={(e) => handleStatusChange(e.target.value)}
                className='border border-gray-300 px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-primary disabled:opacity-50 w-full sm:w-auto'
              >
                <option value='Pending'>Pending</option>
                <option value='In Process'>In Process</option>
                <option value='Completed'>Completed</option>
              </select>
              {query.status === 'Completed' && (
                <span className='text-xs text-gray-500'>This query is resolved</span>
              )}
            </div>
          </div>
        </div>

        {}
        <div className='grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6'>
          {}
          <div className='space-y-6'>
            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>User Information</h2>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Name</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>{query.name}</p>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Email</p>
                  <p className='text-sm font-medium text-gray-800 mt-2 break-all'>{query.email}</p>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>User Type</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>{query.userId ? 'Registered User' : 'Guest'}</p>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Submitted On</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>{new Date(query.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>Query Message</h2>
              <div className='bg-gray-50 p-4 rounded-lg border border-gray-200'>
                <p className='text-sm text-gray-800 whitespace-pre-wrap'>{query.message}</p>
              </div>
              <div className='mt-4'>
                <p className='text-xs text-gray-500 uppercase font-semibold'>Submitted On</p>
                <p className='text-sm font-medium text-gray-800 mt-2'>{new Date(query.createdAt).toLocaleString()}</p>
              </div>
            </div>

            {}
            {query.adminMessage && (
              <div className='bg-white rounded-lg border border-gray-200 p-6'>
                <h2 className='text-xl font-bold text-gray-800 mb-4'>Message Sent to User</h2>
                <div className='bg-blue-50 border-l-4 border-blue-500 p-4 rounded'>
                  <p className='text-sm text-gray-800 whitespace-pre-wrap'>{query.adminMessage}</p>
                </div>
              </div>
            )}
          </div>

          {}
          <div className='space-y-6'>
            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>Response Guidelines</h2>
              <div className='space-y-4'>
                <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
                  <h3 className='font-semibold text-blue-900 mb-2 flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' /></svg> Response Checklist</h3>
                  <ul className='text-sm text-blue-800 space-y-2'>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Read the query message carefully</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Understand the user's concern or question</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Prepare a clear and helpful response</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Provide relevant information or solutions</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Be professional and courteous</li>
                  </ul>
                </div>

                <div className='bg-green-50 border border-green-200 rounded-lg p-4'>
                  <h3 className='font-semibold text-green-900 mb-2 flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' /></svg> Common Query Types</h3>
                  <ul className='text-sm text-green-800 space-y-1'>
                    <li>• Product inquiries</li>
                    <li>• Order status questions</li>
                    <li>• Account-related issues</li>
                    <li>• General information requests</li>
                    <li>• Partnership or business inquiries</li>
                  </ul>
                </div>

                <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                  <h3 className='font-semibold text-yellow-900 mb-2 flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M13 10V3L4 14h7v7l9-11h-7z' /></svg> Quick Actions</h3>
                  <ul className='text-sm text-yellow-800 space-y-1'>
                    <li>• Move to "In Process" to send a message</li>
                    <li>• Mark as "Completed" when resolved</li>
                    <li>• User receives email at each status change</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {}
        {showMessageDialog && (
          <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
            <div className='bg-white rounded-lg max-w-md w-full p-6 shadow-lg'>
              <h3 className='text-lg font-bold text-gray-800 mb-4'>Send Message to User</h3>
              <p className='text-sm text-gray-600 mb-4'>
                Write a message to the user about their query. This will be sent via email.
              </p>
              <textarea
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                placeholder='Type your message here...'
                className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none'
                rows='5'
              />
              <div className='flex gap-3 mt-6'>
                <button
                  onClick={() => {
                    setShowMessageDialog(false);
                    setAdminMessage('');
                  }}
                  className='flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition font-medium'
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={messageLoading}
                  className='flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dull transition disabled:opacity-50 font-medium'
                >
                  {messageLoading ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactQueryDetails;
