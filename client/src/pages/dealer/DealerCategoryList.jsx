import React, { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const DealerCategoryList = () => {
    const { axios, navigate } = useAppContext()
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [dealerCategories, setDealerCategories] = useState([])
    const [allCategories, setAllCategories] = useState([])
    const [selectedCategories, setSelectedCategories] = useState([])
    const [showPasswordModal, setShowPasswordModal] = useState(false)
    const [password, setPassword] = useState('')
    const [passwordLoading, setPasswordLoading] = useState(false)

    useEffect(() => {
        fetchCategories()
        fetchAllCategories()
    }, [])

    const fetchCategories = async () => {
        setLoading(true)
        try {
            const dealerId = localStorage.getItem('dealerId')
            if (!dealerId) {
                toast.error('Dealer ID not found. Please login again.')
                return
            }

            const dealerRes = await axios.get(`/api/dealer/dealer-profile/${dealerId}`)
            if (dealerRes.data.success) {
                const interestedCategoryNames = dealerRes.data.dealer.interestedCategories || []

                const allCatsRes = await axios.get('/api/category/get')
                if (allCatsRes.data.success) {
                    
                    const filteredCategories = allCatsRes.data.categories.filter(cat => 
                        interestedCategoryNames.includes(cat.name)
                    )
                    setCategories(filteredCategories)
                    setDealerCategories(filteredCategories)
                }
            }
        } catch (error) {
            toast.error('Failed to fetch categories')
        } finally {
            setLoading(false)
        }
    }

    const fetchAllCategories = async () => {
        try {
            const { data } = await axios.get('/api/category/get')
            if (data.success) {
                setAllCategories(data.categories)
            }
        } catch (error) {
        }
    }

    const getNewCategories = () => {
        const dealerCategoryNames = dealerCategories.map(cat => cat.name)
        return allCategories.filter(cat => !dealerCategoryNames.includes(cat.name))
    }

    const handleOpenModal = () => {
        setSelectedCategories([])
        setShowModal(true)
    }

    const handleCategoryToggle = (categoryName) => {
        setSelectedCategories(prev => {
            if (prev.includes(categoryName)) {
                return prev.filter(cat => cat !== categoryName)
            } else {
                return [...prev, categoryName]
            }
        })
    }

    const handleRequestCategories = async () => {
        if (selectedCategories.length === 0) {
            toast.error('Please select at least one category')
            return
        }
        setShowPasswordModal(true)
    }

    const handleVerifyPassword = async () => {
        if (!password.trim()) {
            toast.error('Please enter your password')
            return
        }

        setPasswordLoading(true)
        try {
            const dealerId = localStorage.getItem('dealerId')
            const { data } = await axios.post('/api/dealer/add-categories', {
                dealerId,
                categories: selectedCategories,
                password
            })

            if (data.success) {
                toast.success('Categories added successfully!')
                setShowPasswordModal(false)
                setShowModal(false)
                setPassword('')
                setSelectedCategories([])
                fetchCategories()
                navigate('/dealer')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add categories')
        } finally {
            setPasswordLoading(false)
        }
    }

    const filteredCategories = categories
        .filter(category => {
            if (filter === 'all') return true
            return category.status === filter
        })
        .filter(category =>
            category.name.toLowerCase().includes(searchTerm.toLowerCase())
        )

    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-7xl mx-auto space-y-8'>
                {}
                <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4'>
                    <div>
                        <h1 className='text-2xl font-bold text-gray-800'>Category List</h1>
                        <p className='text-gray-500 mt-1'>Manage your categories. Total Categories: <span className="font-bold text-gray-700">{categories.length}</span></p>
                    </div>
                    <button
                        onClick={handleOpenModal}
                        className='px-6 py-3 bg-blue-600 text-white rounded-xl shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-all duration-300 font-bold active:scale-[0.98]'
                    >
                        Add New Category
                    </button>
                </div>

                {}
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6'>
                    <div className='flex flex-col md:flex-row gap-4 items-center'>
                        <div className='flex-1 w-full'>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                                </div>
                                <input
                                    type='text'
                                    placeholder='Search by category name...'
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className='w-full pl-11 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300'
                                />
                            </div>
                        </div>
                        <div className='flex gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 md:pb-0'>
                            {['all', 'approved', 'pending', 'rejected'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`px-5 py-2.5 rounded-xl font-bold transition-all duration-300 whitespace-nowrap text-sm ${
                                        filter === status
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                            : 'bg-gray-50 text-gray-500 border border-gray-200 hover:text-gray-800 hover:bg-gray-100'
                                    }`}
                                >
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {}
                <div className='animate-slide-up' style={{ animationDelay: '0.1s' }}>
                    {loading ? (
                        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
                             {[...Array(8)].map((_, i) => (
                                <div key={i} className='bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm animate-pulse'>
                                    <div className="h-48 bg-gray-200"></div>
                                    <div className="p-5">
                                        <div className="h-5 bg-gray-200 rounded-md w-2/3 mx-auto"></div>
                                    </div>
                                </div>
                             ))}
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className='bg-white rounded-2xl shadow-sm border border-gray-100 py-20 text-center'>
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">No categories found</h3>
                            <p className='text-gray-500 mt-2'>Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
                            {filteredCategories.map(category => (
                                <div key={category._id} className='bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group'>
                                    <div className='relative overflow-hidden'>
                                        <img
                                            src={category.imageUrl}
                                            alt={category.name}
                                            className='w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110'
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                                        <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${
                                            category.status === 'approved' ? 'bg-emerald-500/90 text-white' :
                                            category.status === 'pending' ? 'bg-amber-500/90 text-white' :
                                            'bg-red-500/90 text-white'
                                        }`}>
                                            {category.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className='p-5 text-center relative bg-white'>
                                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 w-8 h-1 rounded-full bg-gray-200"></div>
                                        <h3 className='font-bold text-gray-800 text-lg truncate'>{category.name}</h3>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {}
            {showModal && (
                <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                    <div className='bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-slide-up flex flex-col'>
                        <div className='flex items-center justify-between p-6 border-b border-gray-100'>
                            <div>
                                <h3 className='text-2xl font-bold text-gray-800'>Add New Categories</h3>
                                <p className='text-sm text-gray-500 mt-1'>Select categories you want to sell products for</p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className='w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors'
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-0 overflow-y-auto flex-1'>
                            {}
                            <div className='p-6 bg-gray-50/50 border-r border-gray-100'>
                                <h4 className='text-sm font-bold text-gray-400 uppercase tracking-wider mb-4'>Your Active Categories</h4>
                                <div className='space-y-3'>
                                    {dealerCategories.length === 0 ? (
                                        <div className="p-4 bg-white rounded-xl border border-dashed border-gray-200 text-center text-gray-500 text-sm">
                                            You don't have any categories yet
                                        </div>
                                    ) : (
                                        dealerCategories.map(category => (
                                            <div key={category._id} className='flex items-center gap-4 p-3 bg-white rounded-xl border border-gray-100 shadow-sm'>
                                                <div className="relative">
                                                    <img
                                                        src={category.imageUrl}
                                                        alt={category.name}
                                                        className='w-12 h-12 object-cover rounded-lg'
                                                    />
                                                    <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                                                </div>
                                                <span className='font-bold text-gray-800'>{category.name}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {}
                            <div className='p-6'>
                                <h4 className='text-sm font-bold text-blue-500 uppercase tracking-wider mb-4'>Available Categories</h4>
                                <div className='space-y-3'>
                                    {getNewCategories().length === 0 ? (
                                        <div className="p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-center text-gray-500 text-sm">
                                            No more categories available to add
                                        </div>
                                    ) : (
                                        getNewCategories().map(category => (
                                            <label key={category._id} className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
                                                selectedCategories.includes(category.name) 
                                                ? 'bg-blue-50 border-blue-200 shadow-sm' 
                                                : 'bg-white border-gray-100 hover:border-blue-300 hover:shadow-sm'
                                            }`}>
                                                <div className="relative flex items-center justify-center">
                                                    <input
                                                        type='checkbox'
                                                        checked={selectedCategories.includes(category.name)}
                                                        onChange={() => handleCategoryToggle(category.name)}
                                                        className='peer sr-only'
                                                    />
                                                    <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors ${
                                                        selectedCategories.includes(category.name)
                                                        ? 'bg-blue-600 border-blue-600'
                                                        : 'border-gray-300 bg-white'
                                                    }`}>
                                                        {selectedCategories.includes(category.name) && (
                                                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                                        )}
                                                    </div>
                                                </div>
                                                <img
                                                    src={category.imageUrl}
                                                    alt={category.name}
                                                    className='w-12 h-12 object-cover rounded-lg'
                                                />
                                                <span className={`font-bold transition-colors ${
                                                    selectedCategories.includes(category.name) ? 'text-blue-900' : 'text-gray-700'
                                                }`}>{category.name}</span>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className='flex gap-3 p-6 border-t border-gray-100 bg-gray-50/50'>
                            <button
                                onClick={() => setShowModal(false)}
                                className='flex-1 px-6 py-3.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-bold'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRequestCategories}
                                disabled={selectedCategories.length === 0}
                                className='flex-1 px-6 py-3.5 bg-blue-600 text-white rounded-xl shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
                            >
                                Confirm & Verify ({selectedCategories.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {}
            {showPasswordModal && (
                <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                    <div className='bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-slide-up'>
                        <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
                        <div className="p-6 md:p-8">
                            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                            </div>
                            <h3 className='text-xl font-bold text-gray-800 mb-2'>Verify Password</h3>
                            <p className='text-gray-500 text-sm mb-6 leading-relaxed'>
                                Security check. Please enter your account password to confirm adding <span className="font-bold text-gray-700">{selectedCategories.length}</span> new categories to your profile.
                            </p>
                            <div className='mb-6'>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2'>Password</label>
                                <input
                                    type='password'
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder='Enter your password'
                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300'
                                />
                            </div>
                            <div className='flex gap-3'>
                                <button
                                    onClick={() => {
                                        setShowPasswordModal(false)
                                        setPassword('')
                                    }}
                                    className='flex-1 px-4 py-3.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-bold'
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleVerifyPassword}
                                    disabled={passwordLoading || !password.trim()}
                                    className='flex-1 px-4 py-3.5 bg-blue-600 text-white rounded-xl shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold disabled:opacity-50 active:scale-[0.98]'
                                >
                                    {passwordLoading ? 'Verifying...' : 'Verify'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DealerCategoryList
