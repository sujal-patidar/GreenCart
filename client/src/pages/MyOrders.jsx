import { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const MyOrders = () => {
    const [myOrders, setMyOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const { currency, axios, navigate, addToCart, user, cartItems, setCartItems } = useAppContext();

    const fetchMyOrders = async () => {
        if (!user) return;
        try {
            const { data } = await axios.get('/api/order/user');
            if (data.success) {
                setMyOrders(data.orders);
            }
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchMyOrders();
        } else {
            setLoading(false);
        }
    }, [user]);

    const filteredOrders = myOrders
        .filter(order => {
            if (filterStatus === 'all') return true;
            return order.orderStatus === filterStatus;
        })
        .filter(order =>
            order._id.toLowerCase().includes(searchTerm.toLowerCase())
        );

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading your orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-10 bg-gray-50/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">My Orders</h1>
                    <p className="text-gray-500 text-sm mt-2">Track and manage your recent purchases</p>
                </div>

                {myOrders.length === 0 ? (
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center animate-fade-in">
                        <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">No orders placed yet</h3>
                        <p className="text-gray-500 mb-8">Discover our fresh products and place your first order.</p>
                        <button
                            onClick={() => navigate('/products')}
                            className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98]"
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <>
                        {}
                        <div className='bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 mb-8'>
                            <div className='flex-1 relative'>
                                <input
                                    type='text'
                                    placeholder='Search by order ID...'
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className='w-full pl-11 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm'
                                />
                                <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>
                            <div className='flex gap-2 flex-wrap'>
                                {['all', 'placed', 'processed', 'delivered'].map(status => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className={`px-5 py-3 rounded-xl font-bold transition-all text-sm ${
                                            filterStatus === status
                                                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                                                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                                        }`}
                                    >
                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {}
                        <div className='space-y-4'>
                            {filteredOrders.length === 0 ? (
                                <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500 font-medium'>
                                    No orders match your filters.
                                </div>
                            ) : (
                                filteredOrders.map((order) => (
                                    <div 
                                        key={order._id} 
                                        className='bg-white rounded-2xl border border-gray-100 p-6 hover:border-emerald-200 hover:shadow-md transition-all duration-300'
                                    >
                                        <div className='grid grid-cols-1 md:grid-cols-9 gap-6 items-center'>
                                            {}
                                            <div className="md:col-span-2 flex items-center gap-4">
                                                <div className='flex gap-2 relative'>
                                                    {order.items?.slice(0, 3).map((item, idx) => {
                                                        const imgSrc = item.product?.image?.[0];
                                                        return (
                                                            <div key={idx} className={`relative z-[${3-idx}] ${idx > 0 ? '-ml-4 shadow-sm' : ''}`}>
                                                                {imgSrc ? (
                                                                    <>
                                                                        <img 
                                                                            src={imgSrc} 
                                                                            alt={item.product?.name}
                                                                            className='w-14 h-14 rounded-xl object-cover border-2 border-white bg-gray-50 shadow-sm'
                                                                            title={`${item.product?.name} (x${item.quantity})`}
                                                                        />
                                                                        {item.quantity > 1 && (
                                                                            <span className='absolute -top-2 -right-2 bg-emerald-600 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold border-2 border-white'>
                                                                                {item.quantity}
                                                                            </span>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    <div className='w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-400 border-2 border-white shadow-sm'>
                                                                        {item.product?.name?.charAt(0) || '?'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                    {order.items?.length > 3 && (
                                                        <div className='w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 border-2 border-white shadow-sm -ml-4 z-0'>
                                                            +{order.items.length - 3}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {}
                                            <div className="md:col-span-1">
                                                <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Order ID</p>
                                                <p className='text-sm font-bold text-gray-800 break-all leading-tight'>{order._id.slice(-8).toUpperCase()}</p>
                                            </div>
                                            <div className="md:col-span-1">
                                                <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Date</p>
                                                <p className='text-sm font-medium text-gray-800'>{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric'})}</p>
                                            </div>
                                            <div className="md:col-span-1">
                                                <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1'>Total ({order.items?.length || 0} items)</p>
                                                <p className='text-sm font-bold text-emerald-600'>{currency}{order.amount.toFixed(2)}</p>
                                            </div>

                                            {}
                                            <div className="md:col-span-2 flex justify-start md:justify-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                                                    order.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                    order.orderStatus === 'processed' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                                                    'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                                        order.orderStatus === 'delivered' ? 'bg-emerald-500' :
                                                        order.orderStatus === 'processed' ? 'bg-blue-500' :
                                                        'bg-amber-500'
                                                    }`}></span>
                                                    {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1) || 'Placed'}
                                                </span>
                                            </div>

                                            {}
                                            <div className='md:col-span-2 flex flex-row gap-2 w-full'>
                                                <button
                                                    onClick={() => navigate(`/order-details/${order._id}`)}
                                                    className='flex-1 flex items-center justify-center h-10 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-bold text-sm transition-all duration-300 active:scale-[0.98]'
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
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
                                                            toast.success('Items added to cart!');
                                                            navigate('/cart');
                                                        } catch (error) {
                                                            toast.error('Failed to reorder');
                                                        }
                                                    }}
                                                    className='flex-1 flex items-center justify-center h-10 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all duration-300 active:scale-[0.98]'
                                                >
                                                    Reorder
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default MyOrders;
