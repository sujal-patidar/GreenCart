import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const AllDealers = () => {
    const { axios } = useAppContext()
    const navigate = useNavigate()
    const [dealers, setDealers] = useState([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [sortBy, setSortBy] = useState('newest')
    const [selectedDealer, setSelectedDealer] = useState(null)
    const [dealerDetails, setDealerDetails] = useState(null)

    useEffect(() => {
        fetchDealers()
    }, [])

    const fetchDealers = async () => {
        setLoading(true)
        try {
            const { data } = await axios.get('/api/dealer/all-dealers')
            if (data.success) {
                setDealers(data.dealers)
            }
        } catch (error) {
            toast.error('Failed to fetch dealers')
        } finally {
            setLoading(false)
        }
    }

    const fetchDealerDetails = async (dealerId) => {
        try {
            const { data } = await axios.get(`/api/dealer/dealer-profile/${dealerId}`)
            if (data.success) {
                setDealerDetails(data.dealer)
                setSelectedDealer(dealerId)
            }
        } catch (error) {
            toast.error('Failed to fetch dealer details')
        }
    }

    const filteredDealers = dealers
        .filter(dealer =>
            dealer.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dealer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dealer.gstNumber.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'newest') {
                return new Date(b.createdAt) - new Date(a.createdAt)
            } else if (sortBy === 'oldest') {
                return new Date(a.createdAt) - new Date(b.createdAt)
            } else if (sortBy === 'name') {
                return a.companyName.localeCompare(b.companyName)
            }
            return 0
        })

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-7xl mx-auto space-y-8'>
                {}
                <div>
                    <h2 className='text-2xl font-bold text-gray-800'>All Dealers</h2>
                    <p className='text-gray-500 mt-1'>Manage and view details for {dealers.length} registered dealers</p>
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
                    
                    <div className="w-full lg:w-auto relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className='w-full lg:w-48 px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 appearance-none text-gray-700 font-medium'
                        >
                            <option value='newest'>Newest First</option>
                            <option value='oldest'>Oldest First</option>
                            <option value='name'>Name (A-Z)</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {}
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden'>
                    <div className='overflow-x-auto'>
                        <table className='w-full border-collapse'>
                            <thead>
                                <tr className='bg-gray-50/50 border-b border-gray-100'>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Company Info</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Contact</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>GST Number</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Joined</th>
                                    <th className='px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider'>Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan='5' className='px-6 py-12 text-center'>
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin mb-3"></div>
                                                <p className='text-gray-500 font-medium'>Loading dealers...</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredDealers.length === 0 ? (
                                    <tr>
                                        <td colSpan='5' className='px-6 py-16 text-center'>
                                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                            </div>
                                            <p className='text-gray-800 font-semibold text-lg'>No dealers found</p>
                                            <p className='text-gray-500 mt-1'>Try adjusting your search or filters.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDealers.map(dealer => (
                                        <tr key={dealer._id} className='hover:bg-cyan-50/30 transition-colors duration-200 group'>
                                            <td className='px-6 py-4'>
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-100 to-cyan-200 flex items-center justify-center text-cyan-700 font-bold border border-cyan-300/50 mr-4 flex-shrink-0">
                                                        {dealer.companyName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className='text-sm font-bold text-gray-800'>{dealer.companyName}</p>
                                                        <p className='text-xs text-gray-500 mt-0.5'>ID: {dealer._id.slice(-6)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <p className='text-sm font-medium text-gray-700'>{dealer.email}</p>
                                                <p className='text-xs text-gray-500 mt-0.5'>{dealer.companyPhone}</p>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <span className='inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200'>
                                                    {dealer.gstNumber}
                                                </span>
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-600 font-medium'>
                                                {formatDate(dealer.createdAt)}
                                            </td>
                                            <td className='px-6 py-4 text-right'>
                                                <div className='flex justify-end gap-2'>
                                                    <button
                                                        onClick={() => fetchDealerDetails(dealer._id)}
                                                        className='px-3 py-1.5 bg-white border border-cyan-200 text-cyan-600 hover:bg-cyan-50 hover:border-cyan-300 rounded-lg text-sm font-semibold transition-all duration-200'
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/admin/edit-dealer/${dealer._id}`)}
                                                        className='px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm shadow-cyan-600/20 rounded-lg text-sm font-semibold transition-all duration-200 opacity-100 md:opacity-0 group-hover:opacity-100'
                                                    >
                                                        Edit
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {}
                {selectedDealer && dealerDetails && (
                    <div className='fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                        <div className='bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-slide-up'>
                            {}
                            <div className='bg-gradient-to-r from-cyan-600 to-cyan-800 p-6 sm:px-8 text-white relative shrink-0'>
                                <div className='absolute top-0 right-0 p-4'>
                                    <button
                                        onClick={() => {
                                            setSelectedDealer(null)
                                            setDealerDetails(null)
                                        }}
                                        className='text-white/70 hover:text-white hover:bg-white/10 rounded-full p-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50'
                                    >
                                        <svg xmlns='http://www.w3.org/2000/svg' className='w-6 h-6' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}><path strokeLinecap='round' strokeLinejoin='round' d='M6 18L18 6M6 6l12 12' /></svg>
                                    </button>
                                </div>
                                <div className="flex items-center gap-5 mt-2">
                                    <div className="h-16 w-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl font-bold shadow-inner">
                                        {dealerDetails.companyName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h2 className='text-2xl font-bold tracking-tight'>{dealerDetails.companyName}</h2>
                                        <p className='text-cyan-100 text-sm mt-1 font-medium flex items-center gap-2'>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                            Verified Dealer Profile
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {}
                            <div className='p-6 sm:p-8 overflow-y-auto'>
                                <div className="space-y-8">
                                    {}
                                    <div>
                                        <h3 className='text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100'>Basic Information</h3>
                                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
                                            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                <p className='text-xs text-gray-500 uppercase font-semibold mb-1'>Company Name</p>
                                                <p className='text-base text-gray-800 font-bold'>{dealerDetails.companyName}</p>
                                            </div>
                                            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                <p className='text-xs text-gray-500 uppercase font-semibold mb-1'>GST Number</p>
                                                <p className='text-base text-gray-800 font-bold tracking-wide'>{dealerDetails.gstNumber}</p>
                                            </div>
                                            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                <p className='text-xs text-gray-500 uppercase font-semibold mb-1'>Email Address</p>
                                                <p className='text-base text-cyan-600 font-semibold truncate'>{dealerDetails.email}</p>
                                            </div>
                                            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                <p className='text-xs text-gray-500 uppercase font-semibold mb-1'>Joined Date</p>
                                                <p className='text-base text-gray-800 font-bold'>{formatDate(dealerDetails.createdAt)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {}
                                    <div>
                                        <h3 className='text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100'>Contact Details</h3>
                                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6'>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600 shrink-0">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                                                </div>
                                                <div>
                                                    <p className='text-xs text-gray-500 font-semibold'>Company Email</p>
                                                    <p className='text-sm text-gray-800 font-medium'>{dealerDetails.companyEmail}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600 shrink-0">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                                </div>
                                                <div>
                                                    <p className='text-xs text-gray-500 font-semibold'>Company Phone</p>
                                                    <p className='text-sm text-gray-800 font-medium'>{dealerDetails.companyPhone}</p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                            <div className="flex items-start gap-3">
                                                <svg className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                                <div>
                                                    <p className='text-xs text-gray-500 font-semibold mb-1'>Registered Address</p>
                                                    <p className='text-sm text-gray-700 leading-relaxed'>{dealerDetails.companyAddress}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {}
                                    <div>
                                        <h3 className='text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100'>Interested Categories</h3>
                                        <div className='flex flex-wrap gap-2'>
                                            {dealerDetails.interestedCategories.map((category, index) => (
                                                <span key={index} className='px-4 py-1.5 bg-white border border-cyan-200 text-cyan-700 rounded-lg text-sm font-semibold shadow-sm'>
                                                    {category}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {}
                            <div className="p-4 sm:px-8 border-t border-gray-100 bg-gray-50 flex justify-end shrink-0">
                                <button
                                    onClick={() => {
                                        setSelectedDealer(null)
                                        setDealerDetails(null)
                                    }}
                                    className='px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all active:scale-95'
                                >
                                    Close Details
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default AllDealers
