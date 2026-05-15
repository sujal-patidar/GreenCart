import { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

const MyProfile = () => {
    const { axios, user, navigate, setUser } = useAppContext()
    const location = useLocation()
    const [activeTab, setActiveTab] = useState(location.state?.tab || 'basic')
    const [loading, setLoading] = useState(false)
    const [preferences, setPreferences] = useState({
        emailDeliveryUpdates: true,
        emailPromotions: true,
        twoFactorAuth: false
    })

    const [basicInfo, setBasicInfo] = useState({
        name: '',
        email: '',
        phone: ''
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

    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
        emailPassword: false,
        phonePassword: false,
        deletePassword: false
    })

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deleteForm, setDeleteForm] = useState({
        reason: '',
        password: ''
    })

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }))
    }

    const fetchPreferences = async () => {
        try {
            const { data } = await axios.post('/api/preferences/get', { userId: user._id })
            if (data.success) {
                setPreferences(data.preferences)
            }
        } catch (error) {
            console.error('Failed to fetch preferences:', error)
        }
    }

    const updatePreference = async (key, value) => {
        try {
            const updateData = { userId: user._id, [key]: value }
            const { data } = await axios.post('/api/preferences/update', updateData)
            if (data.success) {
                setPreferences(data.preferences)
                toast.success('Preference updated')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            return toast.error('Passwords do not match')
        }
        try {
            setLoading(true)
            const { data } = await axios.post('/api/preferences/change-password', {
                userId: user._id,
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
            const { data } = await axios.post('/api/preferences/change-email', {
                userId: user._id,
                ...emailForm
            })
            if (data.success) {
                toast.success(data.message)
                setEmailForm({ newEmail: '', password: '' })
                if (data.user) {
                    setUser(data.user)
                    setBasicInfo({
                        name: data.user.name,
                        email: data.user.email,
                        phone: data.user.phone
                    })
                    // Force page reload to ensure fresh data
                    setTimeout(() => {
                        window.location.reload()
                    }, 1000)
                }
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
            const { data } = await axios.post('/api/preferences/change-phone', {
                userId: user._id,
                ...phoneForm
            })
            if (data.success) {
                toast.success(data.message)
                setPhoneForm({ newPhone: '', password: '' })
                if (data.user) {
                    setUser(data.user)
                    setBasicInfo({
                        name: data.user.name,
                        email: data.user.email,
                        phone: data.user.phone
                    })
                    // Force page reload to ensure fresh data
                    setTimeout(() => {
                        window.location.reload()
                    }, 1000)
                }
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteAccount = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const { data } = await axios.post('/api/preferences/delete-account', {
                userId: user._id,
                ...deleteForm
            })
            if (data.success) {
                toast.success(data.message)
                setShowDeleteModal(false)
                setDeleteForm({ reason: '', password: '' })
                setUser(null)
                navigate('/')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (user) {
            setBasicInfo({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || ''
            })
            fetchPreferences()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user])

    if (!user) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50/50'>
                <p className='text-gray-500 font-medium'>Please login to view your profile</p>
            </div>
        )
    }

    const tabs = [
        { id: 'basic', label: 'Basic Info' },
        { id: 'notifications', label: 'Notifications' },
        { id: 'account', label: 'Account Settings' },
        { id: 'security', label: 'Security' }
    ]

    return (
        <div className='min-h-screen py-10 bg-gray-50/50'>
            <div className='max-w-6xl mx-auto px-4 sm:px-6'>
                {}
                <div className='mb-10'>
                    <h1 className='text-3xl font-bold text-gray-800 tracking-tight'>My Profile</h1>
                    <p className='text-gray-500 text-sm mt-2'>Manage your account settings and preferences</p>
                </div>

                {}
                <div className='bg-white rounded-[2rem] border border-gray-100 mb-8 overflow-hidden shadow-sm'>
                    <div className='flex overflow-x-auto no-scrollbar'>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 px-6 py-5 font-bold text-sm text-center transition-all duration-300 border-b-2 whitespace-nowrap outline-none ${
                                    activeTab === tab.id
                                        ? 'text-emerald-700 border-emerald-600 bg-emerald-50/50'
                                        : 'text-gray-500 border-transparent hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {}
                <div className='bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm'>
                    <div className='p-8 sm:p-10'>
                        {}
                        {activeTab === 'basic' && (
                            <div className="animate-fade-in">
                                <h2 className='text-2xl font-bold text-gray-800 mb-8'>Basic Information</h2>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div className='bg-gray-50/50 rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 transition-colors'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Name</p>
                                        <p className='text-lg font-bold text-gray-800'>{basicInfo.name}</p>
                                    </div>
                                    <div className='bg-gray-50/50 rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 transition-colors'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Email</p>
                                        <p className='text-lg font-bold text-gray-800'>{basicInfo.email}</p>
                                    </div>
                                    <div className='bg-gray-50/50 rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 transition-colors'>
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Phone</p>
                                        <p className={`text-lg font-bold ${basicInfo.phone ? 'text-gray-800' : 'text-gray-400 italic'}`}>
                                            {basicInfo.phone || 'Not provided'}
                                        </p>
                                    </div>
                                    <div className='bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100'>
                                        <p className='text-xs text-emerald-600 uppercase font-bold tracking-wider mb-2'>Account Status</p>
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                                            <p className='text-lg font-bold text-emerald-700'>Active</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {}
                        {activeTab === 'notifications' && (
                            <div className="animate-fade-in">
                                <h2 className='text-2xl font-bold text-gray-800 mb-8'>Notifications & Preferences</h2>
                                <div className='space-y-4 max-w-3xl'>
                                    <div className='flex items-center justify-between p-6 border border-gray-100 rounded-2xl hover:border-emerald-200 hover:shadow-sm transition-all duration-300 group'>
                                        <div>
                                            <p className='font-bold text-gray-800 text-lg group-hover:text-emerald-700 transition-colors'>Delivery Updates</p>
                                            <p className='text-sm text-gray-500 mt-1 font-medium'>Receive email updates about your orders</p>
                                        </div>
                                        <label className='relative inline-flex items-center cursor-pointer'>
                                            <input
                                                type='checkbox'
                                                checked={preferences.emailDeliveryUpdates}
                                                onChange={(e) => updatePreference('emailDeliveryUpdates', e.target.checked)}
                                                className='sr-only peer'
                                            />
                                            <div className='w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500'></div>
                                        </label>
                                    </div>

                                    <div className='flex items-center justify-between p-6 border border-gray-100 rounded-2xl hover:border-emerald-200 hover:shadow-sm transition-all duration-300 group'>
                                        <div>
                                            <p className='font-bold text-gray-800 text-lg group-hover:text-emerald-700 transition-colors'>Promotions</p>
                                            <p className='text-sm text-gray-500 mt-1 font-medium'>Receive promotional offers and discounts</p>
                                        </div>
                                        <label className='relative inline-flex items-center cursor-pointer'>
                                            <input
                                                type='checkbox'
                                                checked={preferences.emailPromotions}
                                                onChange={(e) => updatePreference('emailPromotions', e.target.checked)}
                                                className='sr-only peer'
                                            />
                                            <div className='w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500'></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {}
                        {activeTab === 'account' && (
                            <div className="animate-fade-in">
                                <h2 className='text-2xl font-bold text-gray-800 mb-8'>Account Settings</h2>
                                <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
                                    {}
                                    <div className='border border-gray-100 rounded-2xl p-6 sm:p-8 hover:border-emerald-200 transition-colors'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Password</h3>
                                        <form onSubmit={handleChangePassword} className='space-y-5'>
                                            <div className='relative group'>
                                                <input
                                                    type={showPasswords.currentPassword ? 'text' : 'password'}
                                                    placeholder='Current Password'
                                                    value={passwordForm.currentPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                                    className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('currentPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.currentPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <div className='relative group'>
                                                <input
                                                    type={showPasswords.newPassword ? 'text' : 'password'}
                                                    placeholder='New Password'
                                                    value={passwordForm.newPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                                    className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('newPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.newPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <div className='relative group'>
                                                <input
                                                    type={showPasswords.confirmPassword ? 'text' : 'password'}
                                                    placeholder='Confirm Password'
                                                    value={passwordForm.confirmPassword}
                                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                                    className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('confirmPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.confirmPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                                            >
                                                {loading ? 'Updating...' : 'Update Password'}
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='border border-gray-100 rounded-2xl p-6 sm:p-8 hover:border-emerald-200 transition-colors'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Email</h3>
                                        <form onSubmit={handleChangeEmail} className='space-y-5'>
                                            <input
                                                type='email'
                                                placeholder='New Email'
                                                value={emailForm.newEmail}
                                                onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                                                className='w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                required
                                            />
                                            <div className='relative group'>
                                                <input
                                                    type={showPasswords.emailPassword ? 'text' : 'password'}
                                                    placeholder='Password'
                                                    value={emailForm.password}
                                                    onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                                                    className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('emailPassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.emailPassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                                            >
                                                {loading ? 'Updating...' : 'Update Email'}
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='border border-gray-100 rounded-2xl p-6 sm:p-8 hover:border-emerald-200 transition-colors'>
                                        <h3 className='text-lg font-bold text-gray-800 mb-6'>Change Phone</h3>
                                        <form onSubmit={handleChangePhone} className='space-y-5'>
                                            <input
                                                type='text'
                                                placeholder='New Phone Number'
                                                value={phoneForm.newPhone}
                                                onChange={(e) => setPhoneForm({ ...phoneForm, newPhone: e.target.value })}
                                                className='w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                maxLength={10}
                                                minLength={10}
                                                pattern="\d{10}"
                                                title="Phone number must be exactly 10 digits"
                                                required
                                            />
                                            <div className='relative group'>
                                                <input
                                                    type={showPasswords.phonePassword ? 'text' : 'password'}
                                                    placeholder='Password'
                                                    value={phoneForm.password}
                                                    onChange={(e) => setPhoneForm({ ...phoneForm, password: e.target.value })}
                                                    className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    onClick={() => togglePasswordVisibility('phonePassword')}
                                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
                                                >
                                                    {showPasswords.phonePassword ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <button
                                                type='submit'
                                                disabled={loading}
                                                className='w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                                            >
                                                {loading ? 'Updating...' : 'Update Phone'}
                                            </button>
                                        </form>
                                    </div>

                                    {}
                                    <div className='bg-red-50/50 border border-red-100 rounded-2xl p-6 sm:p-8 hover:border-red-200 transition-colors'>
                                        <h3 className='text-lg font-bold text-red-700 mb-2'>Danger Zone</h3>
                                        <p className='text-sm text-red-600/80 mb-6 font-medium leading-relaxed'>Deleting your account is permanent and cannot be undone. All your data will be removed immediately.</p>
                                        <button
                                            onClick={() => setShowDeleteModal(true)}
                                            className='w-full bg-white text-red-600 border border-red-200 px-6 py-3.5 rounded-xl hover:bg-red-50 transition-colors font-bold'
                                        >
                                            Delete Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {}
                        {activeTab === 'security' && (
                            <div className="animate-fade-in">
                                <h2 className='text-2xl font-bold text-gray-800 mb-8'>Security Settings</h2>
                                <div className='max-w-3xl'>
                                    <div className='flex items-center justify-between p-6 border border-gray-100 rounded-2xl hover:border-emerald-200 hover:shadow-sm transition-all duration-300 group'>
                                        <div>
                                            <p className='font-bold text-gray-800 text-lg flex items-center gap-2 group-hover:text-emerald-700 transition-colors'>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                                </svg>
                                                Two-Factor Authentication
                                            </p>
                                            <p className='text-sm text-gray-500 mt-1 font-medium'>Verify orders with OTP before confirmation</p>
                                        </div>
                                        <label className='relative inline-flex items-center cursor-pointer'>
                                            <input
                                                type='checkbox'
                                                checked={preferences.twoFactorAuth}
                                                onChange={(e) => updatePreference('twoFactorAuth', e.target.checked)}
                                                className='sr-only peer'
                                            />
                                            <div className='w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500'></div>
                                        </label>
                                    </div>
                                    <div className='mt-6 bg-blue-50/50 border border-blue-100 rounded-xl p-5 flex items-start gap-3'>
                                        <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        <p className='text-sm text-blue-800/80 font-medium leading-relaxed'>
                                            When enabled, you'll receive an OTP via email after completing payment. You must verify this OTP to confirm your order.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {}
            {showDeleteModal && (
                <div className='fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                    <div className='bg-white rounded-[2rem] shadow-xl max-w-md w-full p-8 border border-gray-100'>
                        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-5">
                            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        </div>
                        <h3 className='text-2xl font-bold text-gray-800 mb-2'>Delete Account</h3>
                        <p className='text-sm text-gray-500 mb-8 font-medium leading-relaxed'>
                            Your account will be permanently deleted. Please provide a reason and confirm with your password.
                        </p>
                        <form onSubmit={handleDeleteAccount} className='space-y-5'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Reason for Deletion</label>
                                <textarea
                                    value={deleteForm.reason}
                                    onChange={(e) => setDeleteForm({ ...deleteForm, reason: e.target.value })}
                                    className='w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 resize-none'
                                    rows='4'
                                    placeholder='Please tell us why you want to delete your account...'
                                    required
                                />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Confirm Password</label>
                                <div className='relative group'>
                                    <input
                                        type={showPasswords.deletePassword ? 'text' : 'password'}
                                        value={deleteForm.password}
                                        onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                                        className='w-full px-4 py-3.5 pr-12 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                        placeholder='Enter your password'
                                        required
                                    />
                                    <button
                                        type='button'
                                        onClick={() => togglePasswordVisibility('deletePassword')}
                                        className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors'
                                    >
                                        {showPasswords.deletePassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div className='flex gap-3 mt-8'>
                                <button
                                    type='button'
                                    onClick={() => {
                                        setShowDeleteModal(false)
                                        setDeleteForm({ reason: '', password: '' })
                                    }}
                                    className='flex-1 bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200 px-4 py-3.5 rounded-xl transition-colors font-bold'
                                >
                                    Cancel
                                </button>
                                <button
                                    type='submit'
                                    disabled={loading}
                                    className='flex-1 bg-red-600 text-white px-4 py-3.5 rounded-xl hover:bg-red-700 shadow-sm shadow-red-600/20 transition-all duration-300 disabled:opacity-50 font-bold active:scale-[0.98]'
                                >
                                    {loading ? 'Deleting...' : 'Delete Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyProfile
