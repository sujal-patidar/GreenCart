import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import OrderProgressBar from '../components/OrderProgressBar'

const OrderDetails = () => {
    const { orderId } = useParams()
    const navigate = useNavigate()
    const { axios, currency, user, cartItems, setCartItems } = useAppContext()
    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [modalType, setModalType] = useState(null)
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [feedbackText, setFeedbackText] = useState('')
    const [rating, setRating] = useState(0)
    const [buttonLoading, setButtonLoading] = useState(false)
    const [disabledItems, setDisabledItems] = useState({})
    const [showComplaintModal, setShowComplaintModal] = useState(false)
    const [complaintForm, setComplaintForm] = useState({
        subject: '',
        message: ''
    })

    useEffect(() => {
        fetchOrderDetails()
    }, [orderId])

    const fetchOrderDetails = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get(`/api/order/${orderId}`)
            if (data.success) {
                setOrder(data.order)
                checkDisabledButtons([data.order])
            } else {
                toast.error(data.message || 'Order not found')
                navigate('/my-orders')
            }
        } catch (error) {
            toast.error('Failed to fetch order details')
            navigate('/my-orders')
        } finally {
            setLoading(false)
        }
    }

    const checkDisabledButtons = async (orders) => {
        const disabledMap = {}

        for (const ord of orders) {
            for (const item of ord.items) {
                if (!item.product) continue

                const productId = item.product._id
                const key = `${ord._id}::${productId}`

                const [feedbackRes, complainRes] = await Promise.all([
                    axios.get('/api/feedback-complain/check', {
                        params: { user: user._id, product: productId, orderId: ord._id, type: 'Feedback' }
                    }),
                    axios.get('/api/feedback-complain/check', {
                        params: { user: user._id, product: productId, orderId: ord._id, type: 'Complain' }
                    }),
                ])

                disabledMap[key] = {
                    feedback: feedbackRes.data.exists,
                    complain: complainRes.data.exists
                }
            }
        }

        setDisabledItems(disabledMap)
    }

    const handleOpenModal = (type, product) => {
        setSelectedProduct(product ? { ...product, orderId: order._id } : null)
        if (type === 'Complain') {
            setShowComplaintModal(true)
            setComplaintForm({ subject: '', message: '' })
        } else {
            setModalType(type)
            setFeedbackText('')
            setRating(0)
            setShowModal(true)
        }
    }

    const handleSubmit = async () => {
        if (!feedbackText.trim()) {
            toast.error('Please write something.')
            return
        }
        if (!user || !user._id) {
            toast.error('User not logged in properly. Please try refreshing the page.')
            return
        }

        const type = modalType.toLowerCase()
        setButtonLoading(true)

        try {
            const { data } = await axios.post('/api/feedback-complain', {
                user: user._id,
                userName: user.name,
                product: selectedProduct._id,
                orderId: selectedProduct.orderId,
                type: modalType,
                text: feedbackText,
                rating: modalType === 'Feedback' ? rating : undefined,
            })

            toast.success(data.message)
            setShowModal(false)
            fetchOrderDetails()
        } catch (error) {
            toast.error('Something went wrong!')
        } finally {
            setButtonLoading(false)
        }
    }

    const handleComplaintSubmit = async (e) => {
        e.preventDefault()
        if (!complaintForm.subject.trim() || !complaintForm.message.trim()) {
            return toast.error('Please fill in all fields')
        }
        if (!user || !user._id) {
            toast.error('User not logged in properly. Please try refreshing the page.')
            return
        }

        setButtonLoading(true)

        try {
            const { data } = await axios.post('/api/feedback-complain/raise-complaint', {
                userId: user._id,
                userName: user.name,
                userEmail: user.email,
                orderId: order._id,
                productId: selectedProduct?._id,
                subject: complaintForm.subject,
                message: complaintForm.message
            })

            if (data.success) {
                toast.success(`Complaint submitted! Ticket ID: ${data.ticketId}`)
                setShowComplaintModal(false)
                setComplaintForm({ subject: '', message: '' })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Something went wrong!')
        } finally {
            setButtonLoading(false)
        }
    }

    const handleReorder = async () => {
        try {
            const newCart = { ...cartItems };
            for (const item of order.items) {
                const product = item.product;
                if (product) {
                    const itemId = typeof product === 'string' ? product : product._id;
                    if (itemId) {
                        const qty = Number(item.quantity) || 0;
                        newCart[itemId] = (newCart[itemId] || 0) + qty;
                    }
                }
            }
            setCartItems(newCart);
            toast.success('Items added to cart!')
            navigate('/cart')
        } catch (error) {
            toast.error('Failed to reorder')
        }
    }

    const handleDownloadBill = async () => {
        try {
            const response = await axios.get(`/api/order/download-bill/${orderId}`, {
                responseType: 'blob',
                params: { userId: user._id }
            })

            if (response.data instanceof Blob && response.data.size > 0) {
                
                const url = window.URL.createObjectURL(response.data)
                const link = document.createElement('a')
                link.href = url
                link.setAttribute('download', `GreenCart_Invoice_${order._id.slice(-8)}.pdf`)
                document.body.appendChild(link)
                link.click()

                setTimeout(() => {
                    document.body.removeChild(link)
                    window.URL.revokeObjectURL(url)
                }, 100)
                
                toast.success('Bill downloaded successfully!')
            } else {
                toast.error('Failed to download bill - invalid response')
            }
        } catch (error) {
            if (error.response?.status === 400) {
                toast.error('Bill is only available for paid orders')
            } else if (error.response?.status === 403) {
                toast.error('Unauthorized to download this bill')
            } else {
                toast.error('Failed to download bill')
            }
        }
    }

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50'>
                <div className='text-center'>
                    <div className='w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
                    <p className='text-gray-600 font-medium'>Loading order details...</p>
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50'>
                <p className='text-gray-600'>Order not found</p>
            </div>
        )
    }

    return (
        <div className='min-h-screen py-10 bg-gray-50/50'>
            <div className='max-w-4xl mx-auto px-4 sm:px-6'>
                {}
                <div className='mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <button
                                onClick={() => navigate('/my-orders')}
                                className="text-gray-400 hover:text-emerald-600 transition-colors p-1"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                            </button>
                            <span className="text-emerald-600 font-bold text-xs tracking-widest uppercase">Order Details</span>
                        </div>
                        <h1 className='text-3xl font-bold text-gray-800 tracking-tight'>Order #{order._id.slice(-8)}</h1>
                        <p className='text-gray-500 text-sm mt-1 font-mono bg-gray-100/80 px-2 py-0.5 rounded w-max'>{order._id}</p>
                    </div>
                    <button
                        onClick={() => navigate('/my-orders')}
                        className='px-6 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl hover:border-emerald-200 hover:text-emerald-600 transition-colors font-bold text-sm uppercase tracking-wide shadow-sm'
                    >
                        Back to Orders
                    </button>
                </div>

                {}
                <div className='bg-white rounded-3xl border border-gray-100 p-8 mb-8 shadow-sm'>
                    <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-4'>
                        <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Order Date</p>
                            <p className='text-base font-bold text-gray-800 flex items-center gap-2'>
                                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Payment Method</p>
                            <p className='text-base font-bold text-gray-800 flex items-center gap-2'>
                                {order.paymentType === 'COD' ? (
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                ) : (
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                                )}
                                {order.paymentType}
                            </p>
                        </div>
                        <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Payment Status</p>
                            <div className="flex items-center gap-2 mt-0.5">
                                {order.isPaid ? (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-600 uppercase tracking-wider">
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                        Paid
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-600 uppercase tracking-wider">
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        Pending
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Total Amount</p>
                            <p className='text-lg font-black text-emerald-600'>{currency}{order.amount.toFixed(2)}</p>
                        </div>
                    </div>
                </div>

                {}
                <div className="bg-white rounded-3xl border border-gray-100 p-8 mb-8 shadow-sm">
                    <h2 className='text-lg font-bold text-gray-800 mb-6 flex items-center gap-2'>
                        <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"></path></svg>
                        </span>
                        Order Status
                    </h2>
                    <OrderProgressBar orderStatus={order.orderStatus || 'placed'} />
                </div>

                {}
                <div className='bg-white rounded-3xl border border-gray-100 p-8 mb-8 shadow-sm'>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <h2 className='text-lg font-bold text-gray-800 flex items-center gap-2'>
                            <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                            </span>
                            Order Items ({order.items.length})
                        </h2>
                        <div className='flex gap-3'>
                            <button
                                onClick={handleReorder}
                                className='px-4 py-2 border-2 border-emerald-600 text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-bold text-xs uppercase tracking-wide flex items-center gap-2'
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                Reorder
                            </button>
                            {order.isPaid && (
                                <button
                                    onClick={handleDownloadBill}
                                    className='px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all active:scale-[0.98] font-bold text-xs uppercase tracking-wide flex items-center gap-2'
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                    Invoice
                                </button>
                            )}
                        </div>
                    </div>

                    <div className='space-y-4'>
                        {order.items.map((item, idx) => {
                            if (!item.product) return (
                                <div key={idx} className='flex items-center gap-4 p-4 bg-red-50/50 rounded-2xl border border-red-100'>
                                    <p className='text-sm font-bold text-red-500'>Product no longer available</p>
                                </div>
                            );

                            const key = `${order._id}::${item.product._id}`;
                            const isFeedbackDisabled = disabledItems[key]?.feedback;
                            const isComplainDisabled = disabledItems[key]?.complain;

                            return (
                                <div key={idx} className='flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:border-emerald-100 transition-colors'>
                                    <div className='flex items-center gap-4 flex-1'>
                                        <div className="w-20 h-20 bg-white rounded-xl border border-gray-100 flex-shrink-0 flex items-center justify-center p-1">
                                            <img
                                                src={item.product.image?.[0]}
                                                alt={item.product.name}
                                                className='w-full h-full object-cover mix-blend-multiply'
                                            />
                                        </div>
                                        <div className='flex-1'>
                                            <p className='font-bold text-gray-800 leading-tight'>{item.product.name}</p>
                                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 mt-1 uppercase tracking-wider">
                                                {item.product.category}
                                            </span>
                                            <p className='text-xs font-bold text-gray-400 mt-2 uppercase tracking-widest'>Qty: {item.quantity}</p>
                                        </div>
                                        <div className='text-right hidden sm:block'>
                                            <p className='font-black text-gray-800 text-lg'>
                                                {currency}{(item.product.offerPrice * item.quantity).toFixed(2)}
                                            </p>
                                            <p className='text-xs font-bold text-gray-400 mt-1'>
                                                {currency}{item.product.offerPrice} each
                                            </p>
                                        </div>
                                    </div>

                                    <div className='flex sm:flex-col gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100'>
                                        <button
                                            onClick={() => handleOpenModal('Feedback', item.product)}
                                            disabled={isFeedbackDisabled}
                                            className={`px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                                isFeedbackDisabled 
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100'
                                            }`}
                                        >
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                                            {isFeedbackDisabled ? 'Rated' : 'Rate'}
                                        </button>
                                        <button
                                            onClick={() => handleOpenModal('Complain', item.product)}
                                            disabled={isComplainDisabled}
                                            className={`px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                                isComplainDisabled 
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                                : 'bg-white text-gray-600 hover:text-red-600 hover:bg-red-50 border border-gray-200 hover:border-red-100'
                                            }`}
                                        >
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                            {isComplainDisabled ? 'Reported' : 'Help'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {}
                    {order.address && (
                        <div className='bg-white rounded-3xl border border-gray-100 p-8 shadow-sm'>
                            <h2 className='text-lg font-bold text-gray-800 mb-6 flex items-center gap-2'>
                                <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                </span>
                                Delivery Address
                            </h2>
                            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100/50">
                                <p className='font-bold text-gray-800 mb-2'>{order.address.firstName} {order.address.lastName}</p>
                                <p className='text-sm text-gray-600 font-medium leading-relaxed'>{order.address.street}</p>
                                <p className='text-sm text-gray-600 font-medium leading-relaxed'>{order.address.city}, {order.address.state} {order.address.zipcode}</p>
                                <p className='text-sm text-gray-600 font-medium leading-relaxed'>{order.address.country}</p>
                                <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-gray-100 text-xs font-bold text-gray-600">
                                    <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                    {order.address.phone}
                                </div>
                            </div>
                        </div>
                    )}

                    {}
                    <div className='bg-white rounded-3xl border border-gray-100 p-8 shadow-sm'>
                        <h2 className='text-lg font-bold text-gray-800 mb-6 flex items-center gap-2'>
                            <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                            </span>
                            Feedback & Support
                        </h2>
                        <div className='flex flex-col gap-4'>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                You can provide feedback or report issues for each item individually in the list above.
                            </p>
                            <button
                                onClick={() => handleOpenModal('Complain', null)}
                                className='w-full py-3.5 rounded-xl font-bold text-sm transition-all bg-white text-gray-700 border-2 border-gray-200 hover:border-red-200 hover:text-red-600 hover:bg-red-50 uppercase tracking-wide flex items-center justify-center gap-2'
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                General Inquiry
                            </button>
                        </div>
                    </div>
                </div>

                {}
                {showModal && (
                    <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                        <div className='bg-white rounded-[2rem] max-w-md w-full p-8 sm:p-10 shadow-2xl border border-gray-100'>
                            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                            </div>
                            <h3 className='text-2xl font-bold text-gray-800 mb-2 text-center'>Leave {modalType}</h3>
                            <p className="text-gray-500 text-sm text-center mb-8 font-medium">Share your experience with this product</p>
                            
                            {modalType === 'Feedback' && (
                                <div className='mb-6 flex flex-col items-center'>
                                    <div className='flex gap-2'>
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                onClick={() => setRating(star)}
                                                className={`transition-transform hover:scale-110 p-1 ${rating >= star ? 'text-amber-400' : 'text-gray-200'}`}
                                            >
                                                <svg xmlns='http://www.w3.org/2000/svg' className='w-10 h-10' viewBox='0 0 24 24' fill='currentColor'><path d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'/></svg>
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-3">Select Rating</p>
                                </div>
                            )}

                            <div className='mb-8'>
                                <textarea
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    className='w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 resize-none transition-all font-medium'
                                    rows='4'
                                    placeholder={`Tell us more about your experience...`}
                                />
                            </div>

                            <div className='flex gap-3'>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className='flex-1 bg-gray-50 text-gray-700 px-4 py-3.5 rounded-xl hover:bg-gray-100 transition-colors font-bold uppercase tracking-wide text-sm'
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={buttonLoading}
                                    className='flex-1 bg-blue-600 text-white px-4 py-3.5 rounded-xl shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50 font-bold uppercase tracking-wide text-sm'
                                >
                                    {buttonLoading ? 'Submitting...' : 'Submit'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {}
                {showComplaintModal && (
                    <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
                        <div className='bg-white rounded-[2rem] max-w-md w-full p-8 sm:p-10 shadow-2xl border border-gray-100'>
                            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>
                            <h3 className='text-2xl font-bold text-gray-800 mb-2 text-center'>Need Help?</h3>
                            <p className='text-sm text-gray-500 mb-8 text-center font-medium leading-relaxed'>
                                Tell us what went wrong. Our support team will review and get back to you shortly.
                            </p>
                            
                            <form onSubmit={handleComplaintSubmit} className='space-y-5'>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1'>Issue Subject</label>
                                    <input
                                        type='text'
                                        value={complaintForm.subject}
                                        onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })}
                                        className='w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/20 transition-all font-medium'
                                        placeholder='Brief description of the issue'
                                        required
                                    />
                                </div>

                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1'>Details</label>
                                    <textarea
                                        value={complaintForm.message}
                                        onChange={(e) => setComplaintForm({ ...complaintForm, message: e.target.value })}
                                        className='w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/20 resize-none transition-all font-medium'
                                        rows='4'
                                        placeholder='Please provide more details...'
                                        required
                                    />
                                </div>

                                <div className='bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3'>
                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-200">
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"></path></svg>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ref ID</p>
                                        <p className='text-sm font-bold text-gray-700 font-mono'>{order._id}</p>
                                    </div>
                                </div>

                                <div className='flex gap-3 pt-2'>
                                    <button
                                        type='button'
                                        onClick={() => {
                                            setShowComplaintModal(false)
                                            setComplaintForm({ subject: '', message: '' })
                                        }}
                                        className='flex-1 bg-gray-50 text-gray-700 px-4 py-3.5 rounded-xl hover:bg-gray-100 transition-colors font-bold uppercase tracking-wide text-sm'
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type='submit'
                                        disabled={buttonLoading}
                                        className='flex-1 bg-red-600 text-white px-4 py-3.5 rounded-xl shadow-sm shadow-red-600/20 hover:bg-red-700 transition-all active:scale-[0.98] disabled:opacity-50 font-bold uppercase tracking-wide text-sm'
                                    >
                                        {buttonLoading ? 'Submitting...' : 'Submit Issue'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default OrderDetails
