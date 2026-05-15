import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import CODPaymentModal from '../../components/CODPaymentModal'

const DealerOrders = () => {
    const { axios, currency } = useAppContext()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [updatingStatus, setUpdatingStatus] = useState(null)
    const [codModalOpen, setCodModalOpen] = useState(false)
    const [selectedOrderForCOD, setSelectedOrderForCOD] = useState(null)

    useEffect(() => {
        fetchOrders()
    }, [])

    const fetchOrders = async () => {
        setLoading(true)
        try {
            const dealerId = localStorage.getItem('dealerId')
            if (!dealerId) {
                toast.error('Dealer ID not found. Please login again.')
                return
            }
            const { data } = await axios.post('/api/order/dealer-orders', { dealerId })
            if (data.success) {
                setOrders(data.orders)
            }
        } catch (error) {
            toast.error('Failed to fetch orders')
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            setUpdatingStatus(orderId)
            const dealerId = localStorage.getItem('dealerId')
            const { data } = await axios.post('/api/order/update-status', {
                orderId,
                dealerId,
                newStatus
            })
            if (data.success) {
                toast.success(data.message)

                const order = orders.find(o => o._id === orderId)
                if (newStatus === 'delivered' && order?.paymentType === 'COD' && !order?.paymentConfirmedByCOD) {
                    setSelectedOrderForCOD(orderId)
                    setCodModalOpen(true)
                }
                
                fetchOrders()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to update order status')
        } finally {
            setUpdatingStatus(null)
        }
    }

    const filteredOrders = orders
        .filter(order => {
            if (filter === 'all') return true
            return order.orderStatus === filter
        })
        .filter(order =>
            order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.userId.toLowerCase().includes(searchTerm.toLowerCase())
        )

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
                    <h2 className='text-2xl font-bold text-gray-800'>Orders</h2>
                    <p className='text-gray-500 mt-1'>Manage and process {orders.length} incoming orders</p>
                </div>

                {}
                <div className='bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 justify-between items-center'>
                    <div className='w-full lg:w-96'>
                        <div className="relative">
                            <input
                                type='text'
                                placeholder='Search by order ID or user ID...'
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className='w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300'
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>
                    </div>
                    <div className='flex gap-2 flex-wrap'>
                        {['all', 'placed', 'processed', 'delivered'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 text-sm ${
                                    filter === status
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'bg-gray-50/80 text-gray-600 hover:bg-gray-100 border border-gray-200/50'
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
                        <div className='bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm'>
                            <div className="flex flex-col items-center justify-center">
                                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                                <p className='text-gray-500 font-medium'>Loading orders...</p>
                            </div>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className='bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm'>
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800">No orders found</h3>
                            <p className='text-gray-500 mt-1'>Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        filteredOrders.map(order => (
                            <div key={order._id} className='bg-white border border-gray-100 shadow-sm rounded-2xl p-6 transition-all hover:shadow-md'>
                                <div className='grid grid-cols-1 md:grid-cols-7 gap-6 items-center'>
                                    {}
                                    <div className="md:col-span-2 lg:col-span-1">
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-3'>Products</p>
                                        <div className='flex gap-2 flex-wrap'>
                                            {order.items?.slice(0, 3).map((item, idx) => {
                                                const imgSrc = item.product?.image?.[0];
                                                return (
                                                    <div key={idx} className='relative group'>
                                                        {imgSrc ? (
                                                            <>
                                                                <img 
                                                                    src={imgSrc} 
                                                                    alt={item.product?.name}
                                                                    className='w-12 h-12 rounded-xl object-cover border border-gray-200 transition-transform group-hover:scale-105'
                                                                    title={`${item.product?.name} (x${item.quantity})`}
                                                                />
                                                                {item.quantity > 1 && (
                                                                    <span className='absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold ring-2 ring-white shadow-sm'>
                                                                        {item.quantity}
                                                                    </span>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <div className='w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-sm font-bold text-blue-600 border border-blue-100'>
                                                                {item.product?.name?.charAt(0) || '?'}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                            {order.items?.length > 3 && (
                                                <div className='w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-600 border border-gray-200'>
                                                    +{order.items.length - 3}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="md:col-span-2">
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-1'>Order ID</p>
                                        <p className='text-sm font-bold text-gray-800 break-all'>{order._id}</p>
                                        <p className='text-xs text-gray-500 mt-1 flex items-center gap-1'>
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>
                                    
                                    <div className="flex flex-row md:flex-col gap-4 md:gap-1 justify-between md:justify-start border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                                        <div>
                                            <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-1'>Items</p>
                                            <p className='text-sm font-semibold text-gray-800'>{order.items?.length || 0}</p>
                                        </div>
                                        <div className="md:mt-3">
                                            <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-1'>Total</p>
                                            <p className='text-base font-bold text-blue-600'>{currency}{order.amount}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                                        <p className='text-xs text-gray-400 uppercase font-bold tracking-wider mb-2'>Status</p>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                                            order.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' :
                                            order.orderStatus === 'processed' ? 'bg-blue-50 text-blue-700 border border-blue-200/60' :
                                            'bg-amber-50 text-amber-700 border border-amber-200/60'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${
                                                order.orderStatus === 'delivered' ? 'bg-emerald-500' :
                                                order.orderStatus === 'processed' ? 'bg-blue-500' : 'bg-amber-500'
                                            }`}></span>
                                            {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1) || 'Placed'}
                                        </span>
                                    </div>
                                    
                                    <div className='md:col-span-2 flex flex-row md:justify-end gap-3 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100'>
                                        <button
                                            onClick={() => handleUpdateStatus(order._id, 'processed')}
                                            disabled={order.orderStatus !== 'placed' || updatingStatus === order._id}
                                            className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                                                order.orderStatus === 'placed'
                                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-600/20 hover:-translate-y-0.5'
                                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                        >
                                            {updatingStatus === order._id && order.orderStatus === 'placed' ? (
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            ) : null}
                                            Process
                                        </button>
                                        <button
                                            onClick={() => handleUpdateStatus(order._id, 'delivered')}
                                            disabled={order.orderStatus !== 'processed' || updatingStatus === order._id}
                                            className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                                                order.orderStatus === 'processed'
                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 hover:-translate-y-0.5'
                                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                        >
                                            {updatingStatus === order._id && order.orderStatus === 'processed' ? (
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            ) : null}
                                            Deliver
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {}
            <CODPaymentModal 
                orderId={selectedOrderForCOD}
                isOpen={codModalOpen}
                onClose={() => setCodModalOpen(false)}
                onConfirm={() => fetchOrders()}
            />
        </div>
    )
}

export default DealerOrders
