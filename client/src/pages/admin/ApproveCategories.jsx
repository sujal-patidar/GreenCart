import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const ApproveCategories = () => {
    const { axios } = useAppContext()
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('pending')
    const [searchTerm, setSearchTerm] = useState('')
    const [rejectingId, setRejectingId] = useState(null)
    const [rejectionReason, setRejectionReason] = useState('')

    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        setLoading(true)
        try {
            const { data } = await axios.get('/api/category/pending-categories')
            if (data.success) {
                setCategories(data.categories)
            }
        } catch (error) {
            toast.error('Failed to fetch categories')
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (categoryId) => {
        try {
            const { data } = await axios.post('/api/category/approve-category', { categoryId })
            if (data.success) {
                toast.success('Category approved')
                fetchCategories()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to approve category')
        }
    }

    const handleReject = async (categoryId) => {
        if (!rejectionReason.trim()) {
            toast.error('Please provide a rejection reason')
            return
        }

        try {
            const { data } = await axios.post('/api/category/reject-category', {
                categoryId,
                reason: rejectionReason
            })
            if (data.success) {
                toast.success('Category rejected')
                setRejectingId(null)
                setRejectionReason('')
                fetchCategories()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to reject category')
        }
    }

    const filteredCategories = categories
        .filter(category => category.status === filter)
        .filter(category =>
            category.name.toLowerCase().includes(searchTerm.toLowerCase())
        )

    return (
        <div className='flex-1 h-[95vh] overflow-y-auto p-4 md:p-10'>
            <div className='space-y-6'>
                {}
                <div>
                    <h2 className='text-2xl font-bold text-gray-800 mb-2'>Approve Categories</h2>
                    <p className='text-gray-600 text-sm'>Review and approve dealer category submissions</p>
                </div>

                {}
                <div className='flex flex-col md:flex-row gap-4'>
                    <div className='flex-1'>
                        <input
                            type='text'
                            placeholder='Search by category name...'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className='w-full px-4 py-2.5 border border-gray-300 rounded-md outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                        />
                    </div>
                    <div className='flex gap-2'>
                        {['pending', 'approved', 'rejected'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2.5 rounded-md font-medium transition ${
                                    filter === status
                                        ? 'bg-cyan-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {}
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {loading ? (
                        <p className='text-center text-gray-500 py-8 col-span-full'>Loading categories...</p>
                    ) : filteredCategories.length === 0 ? (
                        <p className='text-center text-gray-500 py-8 col-span-full'>No categories found</p>
                    ) : (
                        filteredCategories.map(category => (
                            <div key={category._id} className='bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition'>
                                <div className='relative'>
                                    <img
                                        src={category.imageUrl}
                                        alt={category.name}
                                        className='w-full h-48 object-cover'
                                    />
                                    <span className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-semibold ${
                                        category.status === 'approved' ? 'bg-green-100 text-green-800' :
                                        category.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {category.status}
                                    </span>
                                </div>
                                <div className='p-4'>
                                    <h3 className='font-semibold text-gray-800 text-center mb-4'>{category.name}</h3>

                                    {}
                                    {category.status === 'pending' && (
                                        <div className='flex gap-2'>
                                            <button
                                                onClick={() => handleApprove(category._id)}
                                                className='flex-1 px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-md transition text-sm'
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => setRejectingId(category._id)}
                                                className='flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-md transition text-sm'
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {}
                                    {rejectingId === category._id && (
                                        <div className='mt-4 p-3 bg-red-50 border border-red-200 rounded-md'>
                                            <p className='text-sm font-semibold text-gray-800 mb-2'>Rejection Reason</p>
                                            <textarea
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                placeholder='Enter reason for rejection...'
                                                className='w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none text-sm'
                                                rows='2'
                                            />
                                            <div className='flex gap-2 mt-2'>
                                                <button
                                                    onClick={() => handleReject(category._id)}
                                                    className='flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-md transition text-sm'
                                                >
                                                    Confirm
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setRejectingId(null)
                                                        setRejectionReason('')
                                                    }}
                                                    className='flex-1 px-3 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium rounded-md transition text-sm'
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default ApproveCategories
