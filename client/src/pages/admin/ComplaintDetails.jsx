import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ComplaintDetails = () => {
  const { complaintId } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [type, setType] = useState('Complain');
  const [loading, setLoading] = useState(true);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const [messageLoading, setMessageLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    fetchComplaintDetails();
  }, [complaintId]);

  const fetchComplaintDetails = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/feedback-complain/admin/complains/${complaintId}`);
      
      if (data.success) {
        let complaintData = data.complain;
        setType(data.type || 'Complain');

        if (complaintData.orderId) {
          try {
            const orderIdToFetch = typeof complaintData.orderId === 'object' ? complaintData.orderId._id : complaintData.orderId;
            const orderRes = await axios.get(`/api/order/${orderIdToFetch}`);
            
            if (orderRes.data.success) {
              complaintData.orderDetails = orderRes.data.order;

              if (orderRes.data.order.dealerId) {
                try {
                  const dealerRes = await axios.get(`/api/dealer/dealer-profile/${orderRes.data.order.dealerId}`);
                  if (dealerRes.data.success) {
                    complaintData.dealerDetails = dealerRes.data.dealer;
                  }
                } catch (dealerErr) {
                }
              }
            }
          } catch (orderErr) {
          }
        }

        if (complaintData.user) {
          try {
            const userIdToFetch = typeof complaintData.user === 'object' ? complaintData.user._id : complaintData.user;
            const userRes = await axios.get(`/api/user/${userIdToFetch}`);
            if (userRes.data.success) {
              complaintData.userDetails = userRes.data.user;
            }
          } catch (userErr) {
          }
        }

        setComplaint(complaintData);
      } else {
        toast.error('Details not found');
        navigate('/admin/order-complaints');
      }
    } catch (err) {
      toast.error('Failed to fetch details');
      navigate('/admin/order-complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === 'In Process') {
      setShowMessageDialog(true);
    } else {
      await updateComplaintStatus(newStatus, null);
    }
  };

  const updateComplaintStatus = async (newStatus, message) => {
    setStatusLoading(true);
    try {
      const { data } = await axios.put(`/api/feedback-complain/admin/complains/${complaintId}`, {
        status: newStatus,
        adminMessage: message
      });

      if (data.success) {
        setComplaint((prev) => ({
          ...prev,
          status: newStatus,
          adminMessage: message
        }));
        toast.success(`Complaint marked as '${newStatus}'`);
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
    await updateComplaintStatus('In Process', adminMessage);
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
          <p className='text-gray-600'>Loading details...</p>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <p className='text-gray-600'>Not found</p>
      </div>
    );
  }

  return (
    <div className='flex-1 h-[95vh] overflow-y-auto bg-gray-50'>
      <div className='w-full px-6 py-8'>
        {}
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-gray-800'>{type === 'Feedback' ? 'Feedback Details' : 'Complaint Details'}</h1>
            {type === 'Complain' && <p className='text-gray-600 text-sm mt-1'>Ticket ID: {complaint.ticketId}</p>}
          </div>
          <button
            onClick={() => navigate(type === 'Feedback' ? '/admin/feedbacks' : '/admin/order-complaints')}
            className='px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium'
          >
            {type === 'Feedback' ? 'Back to Feedbacks' : 'Back to Complaints'}
          </button>
        </div>

        {}
        {type === 'Complain' && (
          <div className='bg-white rounded-lg border border-gray-200 p-6 mb-6'>
            <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
              <div>
                <p className='text-xs text-gray-500 uppercase font-semibold'>Current Status</p>
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold mt-2 ${getStatusColor(complaint.status)}`}>
                  {complaint.status}
                </span>
              </div>
              <div className='flex flex-col sm:flex-row gap-2 items-start sm:items-center'>
                <select
                  value={complaint.status}
                  disabled={complaint.status === 'Completed' || statusLoading}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className='border border-gray-300 px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-primary disabled:opacity-50 w-full sm:w-auto'
                >
                  <option value='Pending'>Pending</option>
                  <option value='In Process'>In Process</option>
                  <option value='Completed'>Completed</option>
                </select>
                {complaint.status === 'Completed' && (
                  <span className='text-xs text-gray-500'>This complaint is resolved</span>
                )}
              </div>
            </div>
          </div>
        )}

        {}
        <div className='grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6'>
          {}
          <div className='space-y-6'>
            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>Customer Information</h2>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Name</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.userName}</p>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Email</p>
                  <p className='text-sm font-medium text-gray-800 mt-2 break-all'>{complaint.userEmail || (complaint.userDetails?.email) || 'N/A'}</p>
                </div>
                {complaint.userDetails && (
                  <>
                    <div>
                      <p className='text-xs text-gray-500 uppercase font-semibold'>Phone</p>
                      <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.userDetails.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className='text-xs text-gray-500 uppercase font-semibold'>Account Created</p>
                      <p className='text-sm font-medium text-gray-800 mt-2'>{new Date(complaint.userDetails.createdAt).toLocaleDateString()}</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>{type === 'Feedback' ? 'Feedback Information' : 'Complaint Information'}</h2>
              <div className='space-y-4'>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>{type === 'Feedback' ? 'Rating' : 'Subject'}</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>
                    {type === 'Feedback' 
                      ? (
                        <span className='inline-flex items-center gap-1 text-yellow-600 font-bold'>
                          {complaint.rating} <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        </span>
                      ) 
                      : (complaint.subject || 'N/A')}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Message</p>
                  <div className='bg-gray-50 p-4 rounded-lg mt-2 border border-gray-200'>
                    <p className='text-sm text-gray-800 whitespace-pre-wrap'>{complaint.text}</p>
                  </div>
                </div>
                <div>
                  <p className='text-xs text-gray-500 uppercase font-semibold'>Submitted On</p>
                  <p className='text-sm font-medium text-gray-800 mt-2'>{new Date(complaint.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {}
            {complaint.dealerDetails && (
              <div className='bg-white rounded-lg border border-gray-200 p-6'>
                <h2 className='text-xl font-bold text-gray-800 mb-4'>Dealer Information</h2>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <p className='text-xs text-gray-500 uppercase font-semibold'>Company Name</p>
                    <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.dealerDetails.companyName}</p>
                  </div>
                  <div>
                    <p className='text-xs text-gray-500 uppercase font-semibold'>Email</p>
                    <p className='text-sm font-medium text-gray-800 mt-2 break-all'>{complaint.dealerDetails.companyEmail}</p>
                  </div>
                  <div>
                    <p className='text-xs text-gray-500 uppercase font-semibold'>Phone</p>
                    <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.dealerDetails.companyPhone}</p>
                  </div>
                  <div>
                    <p className='text-xs text-gray-500 uppercase font-semibold'>Service Area</p>
                    <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.dealerDetails.serviceArea || 'N/A'}</p>
                  </div>
                </div>
              </div>
            )}

            {}
            {type === 'Complain' && complaint.adminMessage && (
              <div className='bg-white rounded-lg border border-gray-200 p-6'>
                <h2 className='text-xl font-bold text-gray-800 mb-4'>Message Sent to Customer</h2>
                <div className='bg-blue-50 border-l-4 border-blue-500 p-4 rounded'>
                  <p className='text-sm text-gray-800 whitespace-pre-wrap'>{complaint.adminMessage}</p>
                </div>
              </div>
            )}
          </div>

          {}
          <div className='space-y-6'>
            {}
            <div className='bg-white rounded-lg border border-gray-200 p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>Diagnosis & Resolution</h2>
              <div className='space-y-4'>
                <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
                  <h3 className='font-semibold text-blue-900 mb-2 flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' /></svg> Diagnosis Checklist</h3>
                  <ul className='text-sm text-blue-800 space-y-2'>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Review the message and customer details</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Check the order items and delivery address</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Verify dealer information and service area</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Identify the root cause</li>
                    <li className='flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg> Prepare a resolution message</li>
                  </ul>
                </div>

                <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                  <h3 className='font-semibold text-yellow-900 mb-2 flex items-center gap-2'><svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' /></svg> Common Issues</h3>
                  <ul className='text-sm text-yellow-800 space-y-1'>
                    <li>• Product quality or damage during delivery</li>
                    <li>• Wrong items delivered</li>
                    <li>• Delayed delivery</li>
                    <li>• Missing items from order</li>
                    <li>• Billing or payment issues</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {}
        {complaint.orderDetails ? (
          <div className='bg-white rounded-lg border border-gray-200 p-6 mb-6'>
            <h2 className='text-xl font-bold text-gray-800 mb-4'>Order Summary</h2>

            {}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 pb-6 border-b border-gray-200'>
              <div>
                <p className='text-xs text-gray-600 uppercase font-semibold'>Order ID</p>
                <p className='text-sm font-mono font-medium text-gray-800 mt-2 break-all'>{complaint.orderDetails._id}</p>
              </div>
              <div>
                <p className='text-xs text-gray-600 uppercase font-semibold'>Order Date</p>
                <p className='text-sm font-medium text-gray-800 mt-2'>{new Date(complaint.orderDetails.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className='text-xs text-gray-600 uppercase font-semibold'>Payment Method</p>
                <p className='text-sm font-medium text-gray-800 mt-2'>{complaint.orderDetails.paymentType}</p>
              </div>
              <div>
                <p className='text-xs text-gray-600 uppercase font-semibold'>Total Amount</p>
                <p className='text-lg font-bold text-primary mt-2'>₹{complaint.orderDetails.amount.toFixed(2)}</p>
              </div>
            </div>

            {}
            <div className='mb-6'>
              <h3 className='font-semibold text-gray-800 mb-4'>Items Ordered</h3>
              {complaint.orderDetails.items && complaint.orderDetails.items.length > 0 ? (
                <div className='space-y-4'>
                  {complaint.orderDetails.items.map((item, idx) => {
                    const productImage = item.product?.image 
                      ? (Array.isArray(item.product.image) ? item.product.image[0] : item.product.image)
                      : null;
                    
                    return (
                      <div key={idx} className='flex items-center gap-4 pb-4 border-b border-gray-100 last:border-0'>
                        {productImage ? (
                          <img
                            src={productImage}
                            alt={item.product?.name || 'Product'}
                            className='w-20 h-20 object-cover rounded border border-gray-200'
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className='w-20 h-20 bg-gray-200 rounded border border-gray-300 flex items-center justify-center'>
                            <span className='text-gray-400 text-xs'>No Image</span>
                          </div>
                        )}
                        <div className='flex-1'>
                          <p className='font-medium text-gray-800'>{item.product?.name || 'Product Name Not Available'}</p>
                          <p className='text-xs text-gray-500'>{item.product?.category || 'N/A'}</p>
                          <p className='text-sm text-gray-600 mt-1'>Qty: {item.quantity}</p>
                        </div>
                        <div className='text-right'>
                          <p className='font-semibold text-gray-800'>
                            ₹{item.product?.offerPrice ? (item.product.offerPrice * item.quantity).toFixed(2) : '0.00'}
                          </p>
                          <p className='text-xs text-gray-500 mt-1'>
                            ₹{item.product?.offerPrice || '0.00'}/unit
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div className='pt-4 border-t border-gray-200 mt-4'>
                    <div className='flex justify-between items-center'>
                      <p className='font-semibold text-gray-800'>Total Amount:</p>
                      <p className='font-bold text-lg text-primary'>₹{complaint.orderDetails.amount.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className='text-sm text-gray-500'>No items found in this order</p>
              )}
            </div>

            {}
            {complaint.orderDetails.address && (
              <div className='bg-gray-50 p-4 rounded-lg border border-gray-200'>
                <h3 className='font-semibold text-gray-800 mb-3'>Delivery Address</h3>
                <div className='text-sm text-gray-700 space-y-1'>
                  <p className='font-medium'>{complaint.orderDetails.address.firstName} {complaint.orderDetails.address.lastName}</p>
                  <p>{complaint.orderDetails.address.street}</p>
                  <p>{complaint.orderDetails.address.city}, {complaint.orderDetails.address.state} {complaint.orderDetails.address.zipcode}</p>
                  <p>{complaint.orderDetails.address.country}</p>
                  <p className='mt-2'>Phone: {complaint.orderDetails.address.phone}</p>
                </div>
              </div>
            )}
          </div>
        ) : complaint.orderId ? (
          <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6'>
            <div className='flex items-start gap-3'>
              <svg xmlns='http://www.w3.org/2000/svg' className='w-6 h-6 text-yellow-600 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' /></svg>
              <div>
                <h3 className='font-semibold text-yellow-900 mb-2'>Order Information Not Available</h3>
                <p className='text-sm text-yellow-800'>
                  This item has an associated Order ID ({typeof complaint.orderId === 'object' ? complaint.orderId._id : complaint.orderId}), but the order details could not be loaded. 
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6'>
            <div className='flex items-start gap-3'>
              <svg xmlns='http://www.w3.org/2000/svg' className='w-6 h-6 text-blue-600 flex-shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' /></svg>
              <div>
                <h3 className='font-semibold text-blue-900 mb-2'>{type === 'Feedback' ? 'Order Feedback' : 'General Complaint'}</h3>
                <p className='text-sm text-blue-800'>
                  {type === 'Feedback' 
                    ? 'This feedback is associated with the order shown below.' 
                    : 'This is a general complaint not associated with a specific order. The customer submitted this through the Help & Support section.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {}
        {showMessageDialog && (
          <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
            <div className='bg-white rounded-lg max-w-md w-full p-6 shadow-lg'>
              <h3 className='text-lg font-bold text-gray-800 mb-4'>Send Message to Customer</h3>
              <p className='text-sm text-gray-600 mb-4'>
                Write a message to the customer. This will be sent via email.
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

export default ComplaintDetails;
