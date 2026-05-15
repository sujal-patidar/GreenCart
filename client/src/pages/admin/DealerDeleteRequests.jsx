import { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const DealerDeleteRequests = () => {
    const { axios } = useAppContext()
    const [requests, setRequests] = useState([])
    const [filteredRequests, setFilteredRequests] = useState([])
    const [filter, setFilter] = useState('pending')
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [rejectionReason, setRejectionReason] = useState('')

    useEffect(() => {
        fetchRequests()
    }, [])

    useEffect(() => {
        if (filter === 'all') {
            setFilteredRequests(requests)
        } else {
            setFilteredRequests(requests.filter(req => req.status === filter))
        }
    }, [filter, requests])

    const fetchRequests = async () => {
        try {
            const { data } = await axios.get('/api/dealer/delete-requests')
            if (data.success) {
                setRequests(data.requests)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to fetch delete requests')
        }
    }

    const handleApprove = async (requestId) => {
        if (!confirm('Are you sure you want to approve this deletion? The dealer account will be permanently deleted.')) {
            return
        }

        try {
            const { data } = await axios.post('/api/dealer/approve-delete-request', { requestId })
            if (data.success) {
                toast.success(data.message)
                fetchRequests()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to approve request')
        }
    }

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            return toast.error('Please provide a rejection reason')
        }

        try {
            const { data } = await axios.post('/api/dealer/reject-delete-request', {
                requestId: selectedRequest._id,
                reason: rejectionReason
            })
            if (data.success) {
                toast.success(data.message)
                setShowRejectModal(false)
                setSelectedRequest(null)
                setRejectionReason('')
                fetchRequests()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to reject request')
        }
    }

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800',
            approved: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
        }
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        )
    }

    return (
        <div className='w-full p-4 md:p-8'>
            <div className='mb-6'>
                <h1 className='text-2xl md:text-3xl font-bold text-gray-800'>Dealer Delete Requests</h1>
                <p className='text-gray-600 text-sm mt-1'>Manage dealer account deletion requests</p>
            </div>

            {}
            <div className='flex flex-wrap gap-3 mb-6'>
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                        filter === 'all'
                            ? 'bg-cyan-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    All ({requests.length})
                </button>
                <button
                    onClick={() => setFilter('pending')}
                    className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                        filter === 'pending'
                            ? 'bg-cyan-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    Pending ({requests.filter(r => r.status === 'pending').length})
                </button>
                <button
                    onClick={() => setFilter('approved')}
                    className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                        filter === 'approved'
                            ? 'bg-cyan-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    Approved ({requests.filter(r => r.status === 'approved').length})
                </button>
                <button
                    onClick={() => setFilter('rejected')}
                    className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                        filter === 'rejected'
                            ? 'bg-cyan-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    Rejected ({requests.filter(r => r.status === 'rejected').length})
                </button>
            </div>

            {}
            <div className='bg-white rounded-lg border border-gray-200 overflow-hidden'>
                {filteredRequests.length === 0 ? (
                    <div className='p-8 text-center text-gray-500'>
                        No {filter !== 'all' ? filter : ''} delete requests found
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead className='bg-gray-50 border-b border-gray-200'>
                                <tr>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Company</th>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Email</th>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Reason</th>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Date</th>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Status</th>
                                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase'>Actions</th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-gray-200'>
                                {filteredRequests.map((request) => (
                                    <tr key={request._id} className='hover:bg-gray-50'>
                                        <td className='px-4 py-4 text-sm font-medium text-gray-800'>
                                            {request.companyName}
                                        </td>
                                        <td className='px-4 py-4 text-sm text-gray-600'>
                                            {request.companyEmail}
                                        </td>
                                        <td className='px-4 py-4 text-sm text-gray-600 max-w-xs truncate'>
                                            {request.reason}
                                        </td>
                                        <td className='px-4 py-4 text-sm text-gray-600'>
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className='px-4 py-4'>
                                            {getStatusBadge(request.status)}
                                        </td>
                                        <td className='px-4 py-4'>
                                            {request.status === 'pending' && (
                                                <div className='flex gap-2'>
                                                    <button
                                                        onClick={() => handleApprove(request._id)}
                                                        className='px-3 py-1 bg-cyan-600 text-white rounded hover:bg-cyan-700 transition text-xs font-medium'
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedRequest(request)
                                                            setShowRejectModal(true)
                                                        }}
                                                        className='px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-xs font-medium'
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                            {request.status === 'rejected' && request.rejectionReason && (
                                                <p className='text-xs text-red-600'>
                                                    Reason: {request.rejectionReason}
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {}
            {showRejectModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
                    <div className='bg-white rounded-lg max-w-md w-full p-6'>
                        <h3 className='text-xl font-bold text-gray-800 mb-4'>Reject Delete Request</h3>
                        <p className='text-sm text-gray-600 mb-4'>
                            Please provide a reason for rejecting this deletion request.
                        </p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className='w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 resize-none mb-4'
                            rows='4'
                            placeholder='Enter rejection reason...'
                        />
                        <div className='flex gap-3'>
                            <button
                                onClick={() => {
                                    setShowRejectModal(false)
                                    setSelectedRequest(null)
                                    setRejectionReason('')
                                }}
                                className='flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition font-medium'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                className='flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-medium'
                            >
                                Reject Request
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DealerDeleteRequests
