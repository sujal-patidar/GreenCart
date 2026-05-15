import { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { assets } from '../assets/assets'

const MyAddresses = () => {
    const { axios, navigate, user, fetchUserArea } = useAppContext()
    const [addresses, setAddresses] = useState([])
    const [loading, setLoading] = useState(true)
    const [settingDefault, setSettingDefault] = useState(null)

    const fetchAddresses = async () => {
        if (!user) return;
        try {
            setLoading(true)
            const { data } = await axios.get('/api/address/get')
            if (data.success) {
                setAddresses(data.addresses)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteAddress = async (addressId) => {
        if (!window.confirm('Are you sure you want to delete this address?')) {
            return
        }

        try {
            const { data } = await axios.delete(`/api/address/delete/${addressId}`)
            if (data.success) {
                toast.success('Address deleted successfully')
                fetchAddresses()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const setDefaultAddress = async (addressId) => {
        try {
            setSettingDefault(addressId)
            const { data } = await axios.post(`/api/address/set-default/${addressId}`)
            if (data.success) {
                toast.success('Default address updated')
                await fetchAddresses()
                
                if (fetchUserArea && user) {
                    await fetchUserArea()
                }
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to set default address')
        } finally {
            setSettingDefault(null)
        }
    }

    useEffect(() => {
        if (user) {
            fetchAddresses()
        } else {
            setLoading(false)
        }
    }, [user])

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50/50'>
                <div className='text-center'>
                    <div className='w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
                    <p className='text-gray-600 font-medium'>Loading addresses...</p>
                </div>
            </div>
        )
    }

    const canAddMore = addresses.length < 3

    return (
        <div className='min-h-screen py-10 bg-gray-50/50'>
            <div className='max-w-5xl mx-auto px-4 sm:px-6'>
                {}
                <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10'>
                    <div>
                        <h1 className='text-3xl font-bold text-gray-800 tracking-tight'>My Addresses</h1>
                        <p className='text-gray-500 text-sm mt-2'>Manage your delivery addresses ({addresses.length}/3)</p>
                    </div>
                    {canAddMore && (
                        <button
                            onClick={() => navigate('/add-address', { state: { from: '/my-addresses' } })}
                            className='bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 active:scale-[0.98]'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Add New Address
                        </button>
                    )}
                </div>

                {}
                {addresses.length === 0 ? (
                    <div className='bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center animate-fade-in'>
                        <div className='w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6'>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <h3 className='text-2xl font-bold text-gray-800 mb-2'>No addresses yet</h3>
                        <p className='text-gray-500 mb-8'>Add your first delivery address to get started with GreenCart</p>
                        <button
                            onClick={() => navigate('/add-address', { state: { from: '/my-addresses' } })}
                            className='bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 text-white px-8 py-3.5 rounded-xl font-bold transition-all duration-300 inline-flex items-center gap-2 active:scale-[0.98]'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Add Address Now
                        </button>
                    </div>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {addresses.map((address) => (
                                <div
                                    key={address._id}
                                    className={`rounded-2xl border transition-all duration-300 hover:shadow-md relative overflow-hidden group flex flex-col min-h-[350px] ${
                                        address.isDefault
                                            ? 'border-emerald-500 bg-emerald-50/30'
                                            : 'border-gray-100 bg-white hover:border-emerald-200'
                                    }`}
                                >
                                    {}
                                    {address.isDefault && (
                                        <div className='bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shrink-0'>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                            Default Address
                                        </div>
                                    )}

                                    {}
                                    <div className='p-6 flex flex-col flex-grow'>
                                    <div className='mb-5'>
                                        <p className='font-bold text-gray-800 text-lg flex items-center gap-2'>
                                            {address.firstName} {address.lastName}
                                        </p>
                                        <p className='text-sm text-emerald-700 font-medium mt-1 flex items-center gap-1.5'>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                            {address.phone}
                                        </p>
                                    </div>

                                    <div className='space-y-1.5 mb-8 text-sm text-gray-600 flex-grow leading-relaxed'>
                                        <p className='text-gray-800'>{address.street}</p>
                                        <p>{address.city}, {address.state} {address.zipcode}</p>
                                        <p>{address.country}</p>
                                        <div className='mt-3 pt-3 border-t border-gray-100'>
                                            <p className='text-xs font-bold text-emerald-700 flex items-center gap-1.5'>
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                Service Area: {address.area}
                                            </p>
                                        </div>
                                    </div>

                                    {}
                                    <div className='flex flex-col gap-3 mt-auto'>
                                        {!address.isDefault && (
                                            <button
                                                onClick={() => setDefaultAddress(address._id)}
                                                disabled={settingDefault === address._id}
                                                className='w-full px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
                                            >
                                                {settingDefault === address._id ? (
                                                    <div className="w-4 h-4 border-2 border-emerald-700/30 border-t-emerald-700 rounded-full animate-spin"></div>
                                                ) : 'Set as Default'}
                                            </button>
                                        )}
                                        <div className='flex gap-3'>
                                            <button
                                                onClick={() => navigate('/add-address', {
                                                    state: {
                                                        from: '/my-addresses',
                                                        address: address
                                                    }
                                                })}
                                                className='flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:border-emerald-600 hover:text-emerald-600 transition-colors font-bold text-sm flex items-center justify-center gap-2'
                                                title='Edit Address'
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                                </svg>
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => deleteAddress(address._id)}
                                                className='flex-1 px-4 py-2.5 border border-gray-200 text-red-600 rounded-xl hover:border-red-600 hover:bg-red-50 transition-colors font-bold text-sm flex items-center justify-center gap-2'
                                                title='Delete Address'
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {}
                        {canAddMore && (
                            <button
                                onClick={() => navigate('/add-address', { state: { from: '/my-addresses' } })}
                                className='rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 p-6 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all duration-300 flex flex-col items-center justify-center min-h-[320px] cursor-pointer group'
                            >
                                <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </div>
                                <p className='font-bold text-gray-700 group-hover:text-emerald-700 transition-colors'>Add New Address</p>
                                <p className='text-sm text-gray-500 mt-1 font-medium'>({addresses.length}/3)</p>
                            </button>
                        )}
                    </div>
                )}

                {}
                {addresses.length >= 3 && (
                    <div className='mt-8 bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3'>
                        <svg className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        <div>
                            <h4 className="text-sm font-bold text-amber-800">Address Limit Reached</h4>
                            <p className='text-sm text-amber-700 mt-1'>
                                You have reached the maximum limit of 3 delivery addresses. You must delete an existing address before adding a new one.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default MyAddresses
