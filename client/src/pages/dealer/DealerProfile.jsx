import { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const DealerProfile = () => {
    const { axios, navigate } = useAppContext()
    const [activeTab, setActiveTab] = useState('basic')
    const [loading, setLoading] = useState(false)
    const [dealerId, setDealerId] = useState(null)
    const [dealerInfo, setDealerInfo] = useState({
        companyName: '',
        companyEmail: '',
        companyPhone: '',
        gstNumber: '',
        status: 'active'
    })

    const [basicInfo, setBasicInfo] = useState({
        companyName: '',
        companyEmail: '',
        companyPhone: '',
        gstNumber: ''
    })

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [emailForm, setEmailForm] = useState({
        newEmail: '',
        password: ''
    })

    const [phoneForm, setPhoneForm] = useState({
        newPhone: '',
        password: ''
    })

    const [twoFactorAuth, setTwoFactorAuth] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deleteForm, setDeleteForm] = useState({
        reason: '',
        password: ''
    })

    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
        emailPassword: false,
        phonePassword: false,
        deletePassword: false
    })

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }))
    }

    useEffect(() => {
        const id = localStorage.getItem('dealerId')
        if (!id) {
            toast.error('Please login first')
            navigate('/dealer-login')
            return
        }
        setDealerId(id)
        fetchDealerProfile(id)
    }, [])

    const fetchDealerProfile = async (id) => {
        try {
            const { data } = await axios.post('/api/dealer/get-profile', { dealerId: id })
            if (data.success) {
                setDealerInfo(data.dealer)
                setBasicInfo({
                    companyName: data.dealer.companyName,
                    companyEmail: data.dealer.companyEmail,
                    companyPhone: data.dealer.companyPhone,
                    gstNumber: data.dealer.gstNumber
                })
                setTwoFactorAuth(data.dealer.twoFactorAuth || false)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to fetch profile')
        }
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            return toast.error('Passwords do not match')
        }
        try {
            setLoading(true)
            const { data } = await axios.post('/api/dealer/change-password', {
                dealerId,
                ...passwordForm
            })
            if (data.success) {
                toast.success(data.message)
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleChangeEmail = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const currentDealerId = localStorage.getItem('dealerId')
            const { data } = await axios.post('/api/dealer/change-email', {
                dealerId: currentDealerId,
                ...emailForm
            })
            if (data.success) {
                toast.success(data.message)
                setEmailForm({ newEmail: '', password: '' })
                
                // Force update the state with new email
                const newBasicInfo = {
                    companyName: data.dealer.companyName,
                    companyEmail: data.dealer.companyEmail,
                    companyPhone: data.dealer.companyPhone,
                    gstNumber: data.dealer.gstNumber
                }
                setBasicInfo(newBasicInfo)
                setDealerInfo(data.dealer)
                
                // Force page reload to clear any cache
                setTimeout(() => {
                    window.location.reload()
                }, 1000)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleChangePhone = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const currentDealerId = localStorage.getItem('dealerId')
            const { data } = await axios.post('/api/dealer/change-phone', {
                dealerId: currentDealerId,
                ...phoneForm
            })
            if (data.success) {
                toast.success(data.message)
                setPhoneForm({ newPhone: '', password: '' })
                
                // Force update the state with new phone
                const newBasicInfo = {
                    companyName: data.dealer.companyName,
                    companyEmail: data.dealer.companyEmail,
                    companyPhone: data.dealer.companyPhone,
                    gstNumber: data.dealer.gstNumber
                }
                setBasicInfo(newBasicInfo)
                setDealerInfo(data.dealer)
                
                // Force page reload to clear any cache
                setTimeout(() => {
                    window.location.reload()
                }, 1000)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate2FA = async (value) => {
        try {
            setLoading(true)
            
            const { data } = await axios.post('/api/dealer/update-2fa', {
                dealerId,
                twoFactorAuth: value
            })

            if (data.success) {
                setTwoFactorAuth(value)
                toast.success(value ? '2FA enabled successfully' : '2FA disabled successfully')
            } else {
                toast.error(data.message || 'Failed to update 2FA setting')
                
                setTwoFactorAuth(!value)
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update 2FA setting')
            
            setTwoFactorAuth(!value)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteAccount = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const { data } = await axios.post('/api/dealer/request-delete-account', {
                dealerId,
                ...deleteForm
            })
            if (data.success) {
                toast.success(data.message)
                setShowDeleteModal(false)
                setDeleteForm({ reason: '', password: '' })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    if (!dealerId) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50'>
                <p className='text-gray-600'>Loading...</p>
            </div>
        )
    }

    const tabs = [
        { id: 'basic', label: 'Basic Info' },
        { id: 'account', label: 'Account Settings' },
        { id: 'security', label: 'Security' }
    ]
    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-4xl mx-auto space-y-8'>
                {}
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Dealer Profile</h1>
                    <p className='text-gray-500 mt-1'>Manage your dealer account settings and preferences</p>
                </div>

                {}
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-2 overflow-hidden flex overflow-x-auto gap-2 no-scrollbar'>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap text-sm ${
                                activeTab === tab.id
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {}
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-slide-up'>
                    <div className='p-6 md:p-8 lg:p-10'>
                        {}
                        {activeTab === 'basic' && (
                            <div className="space-y-8 animate-fade-in">
                                <div>
                                    <h2 className='text-xl font-bold text-gray-800'>Basic Information</h2>
                                    <p className='text-sm text-gray-500 mt-1'>Your registered company details</p>
                                </div>
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
                                    <div className='bg-gray-50/80 rounded-2xl p-5 border border-gray-100 transition-all hover:border-gray-200'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Company Name</p>
                                        <p className='text-base font-bold text-gray-800'>{basicInfo.companyName}</p>
                                    </div>
                                    <div className='bg-gray-50/80 rounded-2xl p-5 border border-gray-100 transition-all hover:border-gray-200'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Company Email</p>
                                        <p className='text-base font-bold text-gray-800'>{basicInfo.companyEmail}</p>
                                    </div>
                                    <div className='bg-gray-50/80 rounded-2xl p-5 border border-gray-100 transition-all hover:border-gray-200'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Company Phone</p>
                                        <p className='text-base font-bold text-gray-800'>{basicInfo.companyPhone || 'Not provided'}</p>
                                    </div>
                                    <div className='bg-gray-50/80 rounded-2xl p-5 border border-gray-100 transition-all hover:border-gray-200'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>GST Number</p>
                                        <p className='text-base font-bold text-gray-800'>{basicInfo.gstNumber || 'Not provided'}</p>
                                    </div>
                                    <div className='bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-5 border border-blue-200/50 sm:col-span-2 flex items-center justify-between'>
                                        <div>
                                            <p className='text-xs text-blue-600 uppercase font-bold tracking-wider mb-1'>Account Status</p>
                                            <p className='text-lg font-bold text-blue-800 capitalize'>{dealerInfo.status}</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {}
                        {activeTab === 'account' && (
                            <div className="space-y-10 animate-fade-in">
                                <div>
                                    <h2 className='text-xl font-bold text-gray-800'>Account Settings</h2>
                                    <p className='text-sm text-gray-500 mt-1'>Update your credentials and contact information</p>
                                </div>
                                <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
                                    {}
                                    <div className='bg-white border border-gray-100 shadow-sm rounded-2xl p-6 md:p-8 relative overflow-hidden h-fit hover:border-emerald-200 transition-all duration-300'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Password</h3>
                                        <form onSubmit={handleChangePassword} className='space-y-5'>
                                            <div className='relative'>
                                                <input
                                                    type={showPasswords.currentPassword ? 'text' : 'password'}
                                                    placeholder='Current Password'
                                                    value={passwordForm.currentPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('currentPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.currentPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    )}
                                                </button>
                                            </div>
                                            <div className='relative'>
                                                <input
                                                    type={showPasswords.newPassword ? 'text' : 'password'}
                                                    placeholder='New Password'
                                                    value={passwordForm.newPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('newPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.newPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    )}
                                                </button>
                                            </div>
                                            <div className='relative'>
                                                <input
                                                    type={showPasswords.confirmPassword ? 'text' : 'password'}
                                                    placeholder='Confirm Password'
                                                    value={passwordForm.confirmPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('confirmPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.confirmPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 font-bold active:scale-[0.98]'
                                            >
                                                Update Password
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='bg-white border border-emerald-500/30 shadow-sm rounded-2xl p-6 md:p-8 relative overflow-hidden h-fit hover:border-emerald-500 transition-all duration-300'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Email</h3>
                                        <form onSubmit={handleChangeEmail} className='space-y-4'>
                                            <input
                                                type='email'
                                                placeholder='New Email Address'
                                                value={emailForm.newEmail}
                                                onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                                                className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300'
                                                required
                                            />
                                            <div className='relative'>
                                                <input
                                                    type={showPasswords.emailPassword ? 'text' : 'password'}
                                                    placeholder='Current Password to Verify'
                                                    value={emailForm.password}
                                                    onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 pr-10'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('emailPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.emailPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 font-bold active:scale-[0.98]'
                                            >
                                                Update Email
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='bg-white border border-gray-100 shadow-sm rounded-2xl p-6 md:p-8 relative overflow-hidden h-fit hover:border-emerald-200 transition-all duration-300'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Phone</h3>
                                        <form onSubmit={handleChangePhone} className='space-y-4'>
                                            <input
                                                type='text'
                                                placeholder='New Phone Number'
                                                value={phoneForm.newPhone}
                                                onChange={(e) => setPhoneForm({ ...phoneForm, newPhone: e.target.value })}
                                                className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300'
                                                required
                                            />
                                            <div className='relative'>
                                                <input
                                                    type={showPasswords.phonePassword ? 'text' : 'password'}
                                                    placeholder='Current Password to Verify'
                                                    value={phoneForm.password}
                                                    onChange={(e) => setPhoneForm({ ...phoneForm, password: e.target.value })}
                                                    className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 pr-10'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('phonePassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.phonePassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 font-bold active:scale-[0.98]'
                                            >
                                                Update Phone
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='bg-red-50/50 border border-red-200 shadow-sm rounded-2xl p-6 md:p-8 relative overflow-hidden flex flex-col justify-between hover:border-red-400 transition-all duration-300'>
                                        <div>
                                            <h3 className='text-lg font-bold text-red-600 mb-2'>Danger Zone</h3>
                                            <p className='text-sm text-red-800/80 mb-6 font-medium leading-relaxed'>Deleting your account will send a request to admin for approval. This action cannot be undone once approved.</p>
                                        </div>
                                        <button
                                            onClick={() => setShowDeleteModal(true)}
                                            className='bg-white text-red-600 border border-red-200 px-6 py-3 rounded-xl hover:bg-red-50 transition-all duration-300 font-bold active:scale-[0.98] w-full mt-auto'
                                        >
                                            Request Account Deletion
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {}
                        {activeTab === 'security' && (
                            <div className="space-y-8 animate-fade-in">
                                <div>
                                    <h2 className='text-xl font-bold text-gray-800'>Security Settings</h2>
                                    <p className='text-sm text-gray-500 mt-1'>Enhance the security of your dealer account</p>
                                </div>
                                
                                <div className='bg-white border border-gray-100 shadow-sm rounded-2xl p-6 md:p-8 relative overflow-hidden max-w-3xl'>
                                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                    <div className='flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6'>
                                        <div>
                                            <p className='font-bold text-gray-800 text-lg flex items-center gap-2'>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                                </svg>
                                                Two-Factor Authentication (2FA)
                                            </p>
                                            <p className='text-sm text-gray-500 mt-2 leading-relaxed'>
                                                When enabled, you'll receive an OTP via email after entering your login credentials. You must verify this OTP to access your dealer portal.
                                            </p>
                                        </div>
                                        <label className='relative inline-flex items-center cursor-pointer flex-shrink-0 mt-1'>
                                            <input
                                                type='checkbox'
                                                checked={twoFactorAuth}
                                                onChange={(e) => handleUpdate2FA(e.target.checked)}
                                                disabled={loading}
                                                className='sr-only peer'
                                            />
                                            <div className={`w-14 h-8 rounded-full transition-colors duration-300 ${loading ? 'bg-gray-200' : twoFactorAuth ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                                            <div className={`absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform duration-300 shadow-sm ${twoFactorAuth ? 'translate-x-6' : ''}`}></div>
                                        </label>
                                    </div>
                                    {twoFactorAuth && (
                                        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex gap-3 items-start">
                                            <svg className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                            <p className="text-sm text-emerald-800 font-medium">Two-Factor Authentication is currently actively protecting your account.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {}
            {showDeleteModal && (
                <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                    <div className='bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-slide-up'>
                        <div className="bg-red-600 p-6 text-white">
                            <h3 className='text-xl font-bold mb-1'>Request Account Deletion</h3>
                            <p className='text-red-100 text-sm'>
                                This action requires admin approval and cannot be undone.
                            </p>
                        </div>
                        <div className="p-6">
                            <form onSubmit={handleDeleteAccount} className='space-y-5'>
                                <div>
                                    <label className='block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide'>Reason for Deletion</label>
                                    <textarea
                                        value={deleteForm.reason}
                                        onChange={(e) => setDeleteForm({ ...deleteForm, reason: e.target.value })}
                                        className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 resize-none transition-all'
                                        rows='3'
                                        placeholder='Please tell us why you want to leave...'
                                        required
                                    />
                                </div>
                                <div>
                                    <label className='block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide'>Confirm Password</label>
                                    <div className='relative'>
                                        <input
                                            type={showPasswords.deletePassword ? 'text' : 'password'}
                                            value={deleteForm.password}
                                            onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                                            className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all pr-10'
                                            placeholder='Enter your password'
                                            required
                                        />
                                        <button
                                            type='button'
                                            onClick={() => togglePasswordVisibility('deletePassword')}
                                            className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 transition-colors'
                                        >
                                            {showPasswords.deletePassword ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                <div className='flex gap-3 pt-2'>
                                    <button
                                        type='button'
                                        onClick={() => {
                                            setShowDeleteModal(false)
                                            setDeleteForm({ reason: '', password: '' })
                                        }}
                                        className='flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-200 transition-colors font-bold'
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type='submit'
                                        disabled={loading}
                                        className='flex-1 bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 shadow-sm shadow-red-600/20 transition-all disabled:opacity-50 font-bold active:scale-[0.98]'
                                    >
                                        {loading ? 'Submitting...' : 'Submit Request'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DealerProfile
