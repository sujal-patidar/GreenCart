import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminComplain = () => {
  const [complains, setComplains] = useState([]);
  const [loadingStatusId, setLoadingStatusId] = useState(null);

  useEffect(() => {
    const fetchComplains = async () => {
      try {
        const { data } = await axios.get('/api/feedback-complain/admin/complains');
        if (data.success) {
          setComplains(data.complains);
        } else {
        }
      } catch (err) {
      }
    };

    fetchComplains();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    setLoadingStatusId(id);
    try {
      const { data } = await axios.put(`/api/feedback-complain/admin/complains/${id}`, { status: newStatus });
      
      if (data.success) {
        setComplains((prev) =>
          prev.map((cp) =>
            cp._id === id ? { ...cp, status: newStatus } : cp
          )
        );

        toast.success(`Complaint marked as '${newStatus}'`);
      }
    } catch (err) {
      toast.error('Failed to update status.');
    } finally {
      setLoadingStatusId(null);
    }
  };

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-4 text-lg font-medium">All Complaints</h2>
        {complains.length === 0 ? (
          <p className="text-center text-gray-500">No complaints available</p>
        ) : (
          <div className="flex flex-col items-center max-w-7xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
            <table className="md:table-auto table-fixed w-full overflow-hidden">
              <thead className="text-gray-900 text-sm text-left bg-gray-100">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Ticket ID</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">User</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap hidden md:table-cell">Subject</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Order Info</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Date</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700">
                {complains.map((cp) => (
                  <tr key={cp._id} className="border-t border-gray-300/20 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{cp.ticketId || 'N/A'}</td>
                    <td className="px-4 py-3">{cp.userName}</td>
                    <td className="px-4 py-3 hidden md:table-cell truncate">{cp.subject || 'N/A'}</td>
                    <td className="px-4 py-3">
                      {cp.orderId ? (
                        <div className="text-xs">
                          <p className="font-bold text-emerald-600">Amt: ₹{cp.orderId.amount}</p>
                          <div className="text-[10px] text-gray-500 max-w-[150px] truncate">
                            {cp.orderId.items?.map(i => i.product?.name).join(', ') || 'No Items'}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-xs">No order linked</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{new Date(cp.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      {loadingStatusId === cp._id ? (
                        <div className="text-blue-500 text-sm animate-pulse">Updating...</div>
                      ) : (
                        <select
                          value={cp.status || 'Pending'}
                          disabled={cp.status === 'Completed'}
                          onChange={(e) => handleStatusChange(cp._id, e.target.value)}
                          className="border border-gray-300 px-2 py-1 rounded-md text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Process">In Process</option>
                          <option value="Completed">Completed</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminComplain;
