import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ContactQueries = () => {
  const [queries, setQueries] = useState([]);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const { data } = await axios.get('/api/contact/admin/queries');
      if (data.success) {
        setQueries(data.contacts);
      } else {
      }
    } catch (err) {
      toast.error('Failed to fetch contact queries');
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
          <h2 className="text-lg font-medium">Contact Queries</h2>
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
        {queries.filter(q => filter === 'All' || (q.status || 'Pending') === filter).length === 0 ? (
          <p className="text-center text-gray-500">No contact queries available</p>
        ) : (
          <div className="space-y-4">
            {queries.filter(q => filter === 'All' || (q.status || 'Pending') === filter).map((query) => (
              <div key={query._id} className="bg-white border border-gray-300/20 rounded-lg overflow-hidden">
                {}
                <div className="p-4 border-b border-gray-200 hover:bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Ticket ID</p>
                      <p className="font-mono text-sm font-bold text-primary">{query.ticketId || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Name</p>
                      <p className="text-sm font-medium">{query.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Email</p>
                      <p className="text-sm truncate">{query.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Date</p>
                      <p className="text-sm">{new Date(query.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(query.status)}`}>
                        {query.status || 'Pending'}
                      </span>
                      <button
                        onClick={() => navigate(`/admin/contact-query/${query._id}`)}
                        className="px-3 py-1 bg-primary text-white rounded text-xs font-medium hover:bg-primary-dull transition"
                      >
                        View Details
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

export default ContactQueries;
