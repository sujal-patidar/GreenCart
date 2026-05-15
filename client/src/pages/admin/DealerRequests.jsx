import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const DealerRequests = () => {
    const { axios } = useAppContext()
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('pending')
    const [searchTerm, setSearchTerm] = useState('')
    const [rejectingId, setRejectingId] = useState(null)
    const [rejectionReason, setRejectionReason] = useState('')

    useEffect(() => {
        fetchRequests()
    }, [])

    const fetchRequests = async () => {
        setLoading(true)
        try {
            const { data } = await axios.get('/api/dealer/requests')
            if (data.success) {
                setRequests(data.requests)
            }
        } catch (error) {
            toast.error('Failed to fetch dealer requests')
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (requestId) => {
        try {
            const { data } = await axios.post('/api/dealer/approve-request', { requestId })
            if (data.success) {
                toast.success('Dealer request approved')
                fetchRequests()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to approve request')
        }
    }

    const handleReject = async (requestId) => {
        if (!rejectionReason.trim()) {
            toast.error('Please provide a rejection reason')
            return
        }

        try {
            const { data } = await axios.post('/api/dealer/reject-request', {
                requestId,
                reason: rejectionReason
            })
            if (data.success) {
                toast.success('Dealer request rejected')
                setRejectingId(null)
                setRejectionReason('')
                fetchRequests()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to reject request')
        }
    }

    const filteredRequests = requests
        .filter(req => req.status === filter)
        .filter(req =>
            req.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.gstNumber.toLowerCase().includes(searchTerm.toLowerCase())
        )

    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-6xl mx-auto space-y-8'>
                {}
                <div>
                    <h2 className='text-2xl font-bold text-gray-800'>Dealer Requests</h2>
                    <p className='text-gray-500 mt-1'>Manage and approve dealer registration requests</p>
                </div>

                {}
                <div className='bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 justify-between items-center'>
                    <div className='w-full lg:w-96'>
                        <div className="relative">
                            <input
                                type='text'
                                placeholder='Search company, email, or GST...'
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className='w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300'
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>
                    </div>
                    
                    <div className='flex gap-2 w-full lg:w-auto bg-gray-100/80 p-1.5 rounded-xl'>
                        {['pending', 'approved', 'rejected'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`flex-1 lg:flex-none px-6 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
                                    filter === status
                                        ? 'bg-white text-cyan-700 shadow-sm border border-gray-200/50'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                                }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {}
                <div className='space-y-4'>
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="w-10 h-10 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin"></div>
                            <p className='text-gray-500 mt-4 font-medium'>Loading requests...</p>
                        </div>
                    ) : filteredRequests.length === 0 ? (
                        <div className='bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm'>
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800">No {filter} requests found</h3>
                            <p className='text-gray-500 mt-1'>Try adjusting your search filters.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredRequests.map(request => (
                                <div key={request._id} className='bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group'>
                                    {}
                                    <div className={`absolute top-0 left-0 w-1 h-full ${
                                        request.status === 'pending' ? 'bg-yellow-400' :
                                        request.status === 'approved' ? 'bg-green-500' :
                                        'bg-red-500'
                                    }`}></div>

                                    <div className="flex justify-between items-start mb-6 pl-2">
                                        <div>
                                            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1'>Company Name</p>
                                            <h3 className='text-lg font-bold text-gray-800'>{request.companyName}</h3>
                                        </div>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                            request.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200/50' :
                                            request.status === 'approved' ? 'bg-green-50 text-green-700 border border-green-200/50' :
                                            'bg-red-50 text-red-700 border border-red-200/50'
                                        }`}>
                                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                        </span>
                                    </div>

                                    <div className='grid grid-cols-2 gap-y-5 gap-x-4 mb-6 pl-2'>
                                        <div>
                                            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1'>Contact</p>
                                            <p className='text-sm text-gray-700 truncate' title={request.email}>{request.email}</p>
                                            <p className='text-sm text-gray-700 mt-0.5'>{request.companyPhone}</p>
                                        </div>
                                        <div>
                                            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1'>GST Number</p>
                                            <p className='text-sm font-medium text-gray-800'>{request.gstNumber}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1'>Categories</p>
                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                {request.interestedCategories.map((cat, idx) => (
                                                    <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md border border-gray-200/60">
                                                        {cat}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="col-span-2">
                                            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1'>Address</p>
                                            <p className='text-sm text-gray-600 line-clamp-2 leading-relaxed bg-gray-50/50 p-2.5 rounded-lg border border-gray-100'>{request.companyAddress}</p>
                                        </div>
                                    </div>

                                    {}
                                    {request.status === 'pending' && (
                                        <div className='flex gap-3 pl-2 pt-2 border-t border-gray-50'>
                                            <button
                                                onClick={() => handleApprove(request._id)}
                                                className='flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold rounded-xl transition-all duration-300 active:scale-95 shadow-sm shadow-cyan-600/20'
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => setRejectingId(request._id)}
                                                className='flex-1 py-2.5 bg-white text-red-600 hover:bg-red-50 border border-red-200 text-sm font-semibold rounded-xl transition-all duration-300 active:scale-95'
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {}
                                    {rejectingId === request._id && (
                                        <div className='absolute inset-0 bg-white/95 backdrop-blur-sm z-10 p-6 flex flex-col justify-center animate-fade-in'>
                                            <p className='text-sm font-bold text-gray-800 mb-3'>Confirm Rejection</p>
                                            <textarea
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                placeholder='Provide a reason for rejection...'
                                                className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-red-400 focus:ring-2 focus:ring-red-400/20 resize-none text-sm mb-4'
                                                rows='3'
                                            />
                                            <div className='flex gap-3'>
                                                <button
                                                    onClick={() => handleReject(request._id)}
                                                    className='flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-all duration-300 active:scale-95 shadow-sm shadow-red-600/20'
                                                >
                                                    Reject Dealer
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setRejectingId(null)
                                                        setRejectionReason('')
                                                    }}
                                                    className='flex-1 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 active:scale-95'
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DealerRequests
