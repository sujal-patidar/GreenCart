import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const OrderComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data } = await axios.get('/api/feedback-complain/admin/complains');
      if (data.success) {
        setComplaints(data.complains);
      } else {
      }
    } catch (err) {
      toast.error('Failed to fetch complaints');
    }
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

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <div className="w-full md:p-10 p-4">
        <div className="flex justify-between items-center pb-4">
          <h2 className="text-lg font-medium">Order Complaints</h2>
          <select 
            className="border border-gray-300 rounded px-3 py-1 outline-none text-sm focus:border-primary"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="In Process">In Process</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        {complaints.filter(c => filter === 'All' || (c.status || 'Pending') === filter).length === 0 ? (
          <p className="text-center text-gray-500">No complaints available</p>
        ) : (
          <div className="space-y-4">
            {complaints.filter(c => filter === 'All' || (c.status || 'Pending') === filter).map((complaint) => (
              <div key={complaint._id} className="bg-white border border-gray-300/20 rounded-lg overflow-hidden">
                {}
                <div className="p-4 border-b border-gray-200 hover:bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Ticket ID</p>
                      <p className="font-mono text-sm font-bold text-primary">{complaint.ticketId || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Customer</p>
                      <p className="text-sm font-medium">{complaint.userName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Subject</p>
                      <p className="text-sm truncate">{complaint.subject || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Date</p>
                      <p className="text-sm">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                        {complaint.status || 'Pending'}
                      </span>
                      <button
                        onClick={() => navigate(`/admin/complaint/${complaint._id}`)}
                        className="px-3 py-1 bg-primary text-white rounded text-xs font-medium hover:bg-primary-dull transition"
                      >
                        See Problem
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderComplaints;
