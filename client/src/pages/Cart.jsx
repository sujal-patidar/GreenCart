import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import toast from "react-hot-toast";

const Cart = () => {
  const {
    products,
    currency,
    cartItems,
    removeFromCart,
    deleteProductFromCart,
    getCartCount,
    updateCartItem,
    navigate,
    getCartAmount,
    axios,
    user,
    setCartItems,
  } = useAppContext();

  const [stage, setStage] = useState(1);
  const [cartArray, setCartArray] = useState([]);
  const [unavailableArray, setUnavailableArray] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentOption, setPaymentOption] = useState("COD");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isRazorpayLoading, setIsRazorpayLoading] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [showPGModal, setShowPGModal] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  const getCart = () => {
    let tempArray = [];
    let unavailableItems = [];
    for (const key in cartItems) {
      const product = products.find((item) => item._id === key);
      if (product) {
        tempArray.push({ ...product, quantity: cartItems[key] });
      } else {
        unavailableItems.push({ _id: key, quantity: cartItems[key] });
      }
    }
    setCartArray(tempArray);
    setUnavailableArray(unavailableItems);
  };

  const getUserAddress = async () => {
    try {
      const { data } = await axios.get('/api/address/get');
      if (data.success) {
        setAddresses(data.addresses);
        
        const defaultAddress = data.addresses.find(addr => addr.isDefault);
        if (defaultAddress) {
          setSelectedAddress(defaultAddress);
        } else if (data.addresses.length > 0) {
          setSelectedAddress(data.addresses[0]);
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleProceedToSummary = () => {
    if (cartArray.length === 0) {
      return toast.error("Your cart is empty");
    }
    setStage(2);
  };

  const handleProceedToPayment = () => {
    if (!selectedAddress) {
      return toast.error("Please select a delivery address");
    }
    setStage(3);
  };

  const placeOrderCOD = async () => {
    if (!selectedAddress) return toast.error("Please select an address");
    try {
      setIsPlacingOrder(true);
      const { data } = await axios.post('/api/order/cod', {
        userId: user._id,
        items: cartArray.map(item => ({ product: item._id, quantity: item.quantity })),
        address: selectedAddress._id,
      });

      if (data.success) {
        if (data.requires2FA) {
          setShow2FAModal(true);
          toast.success("OTP sent to your email. Please verify to confirm order.");
        } else {
          toast.success(data.message);
          setCartItems({});
          navigate(`/order-details/${data.orderId}`);
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const placeOrderRazorpay = async () => {
    if (!selectedAddress) return toast.error("Please select an address");
    try {
      setIsRazorpayLoading(true);
      const amount = getCartAmount();
      const totalAmount = amount + amount * 2 / 100;
      
      const { data } = await axios.post('/api/order/razorpay', {
        amount: totalAmount
      });

      if (!data.success) {
        toast.error(data.message);
        setIsRazorpayLoading(false);
        return;
      }
      
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_WgxamtVupSULV6",
        amount: data.order.amount,
        currency: data.order.currency,
        name: "GreenCart",
        description: "Order Payment",
        order_id: data.order.id,
        handler: async (response) => {
          try {
             const verifyRes = await axios.post('/api/order/razorpay/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userId: user._id,
                items: cartArray.map(item => ({ product: item._id, quantity: item.quantity })),
                address: selectedAddress._id,
             });
             
             if(verifyRes.data.success) {
                if (verifyRes.data.requires2FA) {
                  setShow2FAModal(true);
                  toast.success("OTP sent to your email. Please verify to confirm order.");
                } else {
                  toast.success("Payment successful!");
                  setCartItems({});
                  navigate(`/order-details/${verifyRes.data.orderId}`);
                }
             } else {
                toast.error(verifyRes.data.message);
             }
          } catch(err) {
             toast.error("Payment verification failed");
          } finally {
             setIsRazorpayLoading(false);
          }
        },
        modal: {
          ondismiss: function() {
            setIsRazorpayLoading(false);
          }
        },
        theme: {
          color: "#059669"
        }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.open();
      setShowPGModal(false);
      
    } catch (error) {
      toast.error(error.message);
      setIsRazorpayLoading(false);
    }
  };

  const placeOrderCashfree = async () => {
    if (!selectedAddress) return toast.error("Please select an address");
    try {
      setIsRazorpayLoading(true);
      const amount = getCartAmount();
      const totalAmount = amount + amount * 2 / 100;
      
      const { data } = await axios.post('/api/order/cashfree', {
        amount: Number(totalAmount).toFixed(2),
        customerId: user._id,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: user.phone || '9999999999',
      });

      if (!data.success) {
        toast.error(data.message);
        setIsRazorpayLoading(false);
        return;
      }

      const cashfree = new window.Cashfree({
        mode: "sandbox" 
      });

      const checkoutOptions = {
        paymentSessionId: data.order.payment_session_id,
        redirectTarget: "_modal",
      };

      cashfree.checkout(checkoutOptions).then(async (result) => {
        if (result.error) {
          toast.error(result.error.message);
          setIsRazorpayLoading(false);
        }
        if (result.paymentDetails) {
          try {
            const verifyRes = await axios.post('/api/order/cashfree/verify', {
              order_id: data.order.order_id,
              userId: user._id,
              items: cartArray.map(item => ({ product: item._id, quantity: item.quantity })),
              address: selectedAddress._id,
            });

            if (verifyRes.data.success) {
              if (verifyRes.data.requires2FA) {
                setShow2FAModal(true);
                toast.success("OTP sent to your email. Please verify to confirm order.");
              } else {
                toast.success("Payment successful!");
                setCartItems({});
                navigate(`/order-details/${verifyRes.data.orderId}`);
              }
            } else {
              toast.error(verifyRes.data.message);
            }
          } catch (err) {
            toast.error("Payment verification failed");
          } finally {
            setIsRazorpayLoading(false);
            setShowPGModal(false);
          }
        }
      });
      
    } catch (error) {
      toast.error(error.message);
      setIsRazorpayLoading(false);
    }
  };

  const verify2FAOTP = async () => {
    if (!otpInput) {
      return toast.error('Please enter OTP');
    }
    try {
      setIsRazorpayLoading(true);
      const { data } = await axios.post('/api/order/verify-2fa-otp', {
        userId: user._id,
        otp: otpInput
      });

      if (data.success) {
        toast.success(data.message);
        setShow2FAModal(false);
        setOtpInput('');
        setCartItems({});
        navigate(`/order-details/${data.orderId}`);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsRazorpayLoading(false);
    }
  };

  useEffect(() => {
    if (products.length > 0 && cartItems) {
      getCart();
    }
  }, [products, cartItems]);

  useEffect(() => {
    if (user) {
      getUserAddress();
    }
  }, [user]);

  // Refresh user data when cart page loads to get latest phone number
  useEffect(() => {
    const refreshUserData = async () => {
      try {
        const { data } = await axios.get('/api/user/is-auth');
        if (data.success) {
          
        }
      } catch (error) {
      }
    };
    
    if (user) {
      refreshUserData();
    }
  }, []);

  if (!products.length || !cartItems) return null;

  return (
    <div className="min-h-screen py-10 bg-gray-50/50">
      {}
      <div className="max-w-5xl mx-auto mb-16 px-4 sm:px-6">
        <div className="flex items-center justify-between relative pt-4">
          {[
            { num: 1, label: 'Cart' },
            { num: 2, label: 'Summary' },
            { num: 3, label: 'Payment' }
          ].map((step, index, array) => (
            <div key={step.num} className={`flex items-center ${index < array.length - 1 ? 'flex-1' : ''}`}>
              {}
              <div className="flex flex-col items-center group cursor-pointer transition-all w-14 z-20 relative">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-500 bg-white border-[3px] ${
                  step.num <= stage 
                    ? 'text-emerald-600 border-emerald-500 shadow-md shadow-emerald-500/20'
                    : 'text-gray-400 border-gray-200'
                }`}>
                  {step.num}
                </div>
                <p className={`text-sm font-bold mt-4 transition-colors duration-300 tracking-wide uppercase whitespace-nowrap ${
                  step.num <= stage ? 'text-emerald-700' : 'text-gray-400'
                }`}>
                  {step.label}
                </p>
              </div>

              {}
              {index < array.length - 1 && (
                <div className="flex-1 h-1 bg-gray-200 -mt-10 mx-[-28px] z-10 relative rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500 ease-out"
                    style={{ width: stage > step.num ? '100%' : '0%' }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {}
        {stage === 1 && (
          <div className="animate-fade-in">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Shopping Cart</h1>
                <p className="text-gray-500 text-sm mt-2">Review your items before proceeding to checkout</p>
            </div>
            
            {cartArray.length === 0 ? (
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center animate-fade-in">
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h3>
                <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
                <button
                  onClick={() => { navigate("/products"); scrollTo(0, 0); }}
                  className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98]"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white border border-gray-100 shadow-sm rounded-3xl overflow-hidden mb-8">
                  <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_0.5fr] gap-6 p-6 bg-gray-50/80 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wide">
                    <p className="ml-2">Product</p>
                    <p className="text-center">Price</p>
                    <p className="text-center">Quantity</p>
                    <p className="text-center">Remove</p>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {cartArray.map((product, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_0.5fr] gap-4 md:gap-6 p-6 items-center hover:bg-gray-50/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 bg-gray-50 rounded-2xl flex-shrink-0 border border-gray-100 overflow-hidden">
                                <img
                                src={product.image[0]}
                                alt={product.name}
                                className="w-full h-full object-cover mix-blend-multiply shadow-sm"
                                />
                            </div>
                            <div>
                            <p className="font-bold text-gray-800 text-lg">{product.name}</p>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 mt-1 uppercase tracking-wider">
                                {product.category}
                            </span>
                            </div>
                        </div>
                        <p className="text-center font-bold text-gray-800 md:text-lg">
                            {currency}{product.offerPrice}
                        </p>
                        <div className="flex justify-center">
                            <div className="relative w-24">
                                <select
                                onChange={e => updateCartItem(product._id, Number(e.target.value))}
                                value={cartItems[product._id]}
                                className="w-full text-center bg-gray-50/50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none font-bold text-gray-700 transition-all focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 appearance-none cursor-pointer"
                                >
                                {Array(cartItems[product._id] > 9 ? cartItems[product._id] : 9)
                                    .fill('')
                                    .map((_, idx) => (
                                    <option key={idx} value={idx + 1}>
                                        {idx + 1}
                                    </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => deleteProductFromCart(product._id)}
                            className="text-center w-full md:w-auto flex justify-center group p-2 rounded-xl hover:bg-red-50 transition-colors"
                        >
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                        </div>
                    ))}
                  </div>

                  {unavailableArray.length > 0 && (
                    <div className="p-6 bg-red-50/30 border-t border-red-100">
                      <div className="flex items-center gap-2 mb-4">
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        <h3 className="font-bold text-red-800 text-sm uppercase tracking-wider">Unavailable Items ({unavailableArray.length})</h3>
                      </div>
                      <p className="text-xs text-red-600/70 mb-4 font-medium">These items are either out of stock or not available in your current service area.</p>
                      <div className="space-y-3">
                        {unavailableArray.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-white/60 p-3 rounded-xl border border-red-100/50">
                            <span className="text-sm font-bold text-gray-400 font-mono">{item._id.slice(-8).toUpperCase()}</span>
                            <div className="flex items-center gap-4">
                              <span className="text-xs font-bold text-gray-500">Qty: {item.quantity}</span>
                              <button 
                                onClick={() => deleteProductFromCart(item._id)}
                                className="text-red-400 hover:text-red-600 transition-colors p-1"
                                title="Remove from cart"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                  <button
                    onClick={() => { navigate("/products"); scrollTo(0, 0); }}
                    className="w-full sm:w-auto px-6 py-3.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-bold text-sm transition-colors uppercase tracking-wide"
                  >
                    Continue Shopping
                  </button>
                  <button
                    onClick={handleProceedToSummary}
                    className="w-full sm:w-auto bg-emerald-600 text-white px-10 py-3.5 rounded-xl font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98] uppercase tracking-wide flex items-center justify-center gap-2"
                  >
                    Proceed to Summary
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Stage 2: Order Summary */}
        {stage === 2 && (
          <div className="animate-fade-in">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Order Summary</h1>
                <p className="text-gray-500 text-sm mt-2">Verify your contact details and shipping address</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Order Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Contact Information */}
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:border-emerald-200 transition-colors">
                  <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    </span>
                    Contact Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Name</p>
                      <p className="font-bold text-gray-800">{user?.name}</p>
                    </div>
                    <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Email</p>
                      <p className="font-bold text-gray-800">{user?.email}</p>
                    </div>
                    <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Phone</p>
                      <p className={`font-bold ${user?.phone && user.phone.trim() ? 'text-gray-800' : 'text-gray-400 italic'}`}>
                        {user?.phone && user.phone.trim() ? user.phone : 'Not provided'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('/my-profile', { state: { tab: 'account' } })}
                    className="text-emerald-600 text-sm font-bold hover:text-emerald-700 mt-4 flex items-center gap-1 transition-colors"
                  >
                    Update Contact Info
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </button>
                </div>

                {/* Delivery Address */}
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:border-emerald-200 transition-colors">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </span>
                        Delivery Address
                    </h2>
                    <button
                      onClick={() => navigate('/my-addresses', { state: { from: '/cart' } })}
                      className="text-emerald-600 text-sm font-bold hover:text-emerald-700 transition-colors flex items-center gap-1"
                    >
                      Change
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                    </button>
                  </div>
                  {selectedAddress ? (
                    <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100/50">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0">
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 text-lg mb-1">{selectedAddress.firstName} {selectedAddress.lastName}</p>
                            <p className="text-gray-600 font-medium leading-relaxed">
                                {selectedAddress.street}<br/>
                                {selectedAddress.city}, {selectedAddress.state} {selectedAddress.zipcode}<br/>
                                {selectedAddress.country}
                            </p>
                            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-gray-100 text-xs font-bold text-gray-600">
                                <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                {selectedAddress.phone}
                            </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-gray-500 font-medium mb-3">No delivery address selected</p>
                        <button
                            onClick={() => navigate('/my-addresses', { state: { from: '/cart' } })}
                            className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-bold text-gray-700 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
                        >
                            Select Address
                        </button>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                    </span>
                    Order Items ({cartArray.length})
                  </h2>
                  <div className="space-y-4">
                    {cartArray.map((product, index) => (
                      <div key={index} className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-white rounded-xl border border-gray-100 overflow-hidden flex-shrink-0">
                              <img
                                src={product.image[0]}
                                alt={product.name}
                                className="w-full h-full object-cover mix-blend-multiply p-1"
                              />
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">{product.name}</p>
                            <p className="text-xs font-bold text-gray-400 mt-0.5 tracking-wide uppercase">Qty: {cartItems[product._id]}</p>
                          </div>
                        </div>
                        <p className="font-bold text-gray-800 text-lg">
                          {currency}{(product.offerPrice * cartItems[product._id]).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Price Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm sticky top-24">
                  <h2 className="text-xl font-bold text-gray-800 mb-6">Price Summary</h2>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-gray-600 font-medium">
                      <span>Subtotal</span>
                      <span className="font-bold text-gray-800">{currency}{getCartAmount().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 font-medium">
                      <span>Shipping</span>
                      <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md text-sm">Free Delivery</span>
                    </div>
                    <div className="flex justify-between text-gray-600 font-medium pb-4 border-b border-gray-100">
                      <span>Tax (2%)</span>
                      <span className="font-bold text-gray-800">{currency}{(getCartAmount() * 2 / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-gray-800 font-bold text-lg">Total</span>
                      <span className="text-2xl font-black text-emerald-600">{currency}{(getCartAmount() + getCartAmount() * 2 / 100).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 mt-8">
                    <button
                      onClick={handleProceedToPayment}
                      className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98] uppercase tracking-wide flex items-center justify-center gap-2"
                    >
                      Proceed to Payment
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </button>
                    <button
                      onClick={() => setStage(1)}
                      className="w-full bg-gray-50 text-gray-600 py-3.5 rounded-xl font-bold hover:bg-gray-100 hover:text-gray-900 transition-colors uppercase tracking-wide"
                    >
                      Back to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage 3: Payment */}
        {stage === 3 && (
          <div className="animate-fade-in">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Payment</h1>
                <p className="text-gray-500 text-sm mt-2">Choose your preferred payment method</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Payment Methods */}
              <div className="lg:col-span-2 space-y-6">
                {/* Payment Method Selection */}
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                    </span>
                    Select Payment Method
                  </h2>
                  
                  <div className="space-y-4">
                    {/* COD Option */}
                    <label className={`flex items-center p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${paymentOption === 'COD' ? 'border-emerald-500 bg-emerald-50/30 shadow-sm' : 'border-gray-100 hover:border-emerald-200 hover:bg-gray-50/50'}`}>
                      <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="payment"
                            value="COD"
                            checked={paymentOption === 'COD'}
                            onChange={(e) => setPaymentOption(e.target.value)}
                            className="w-5 h-5 opacity-0 absolute"
                          />
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentOption === 'COD' ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'}`}>
                             {paymentOption === 'COD' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                          </div>
                      </div>
                      <div className="ml-5 flex-1">
                        <p className="font-bold text-gray-800 text-lg">Cash On Delivery</p>
                        <p className="text-sm text-gray-500 font-medium mt-0.5">Pay conveniently when your order arrives</p>
                      </div>
                      <div className="w-12 h-12 bg-white rounded-xl border border-gray-100 flex items-center justify-center text-emerald-600 shadow-sm hidden sm:flex">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                      </div>
                    </label>

                    {/* Razorpay Option */}
                    <label className={`flex items-center p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${paymentOption === 'Razorpay' ? 'border-emerald-500 bg-emerald-50/30 shadow-sm' : 'border-gray-100 hover:border-emerald-200 hover:bg-gray-50/50'}`}>
                      <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="payment"
                            value="Razorpay"
                            checked={paymentOption === 'Razorpay'}
                            onChange={(e) => setPaymentOption(e.target.value)}
                            className="w-5 h-5 opacity-0 absolute"
                          />
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentOption === 'Razorpay' ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'}`}>
                             {paymentOption === 'Razorpay' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                          </div>
                      </div>
                      <div className="ml-5 flex-1">
                        <p className="font-bold text-gray-800 text-lg">Online Payment</p>
                        <p className="text-sm text-gray-500 font-medium mt-0.5">Pay securely with UPI, Cards, or Netbanking</p>
                      </div>
                      <div className="w-12 h-12 bg-white rounded-xl border border-gray-100 flex items-center justify-center text-blue-600 shadow-sm hidden sm:flex">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                      </div>
                    </label>
                  </div>
                </div>

                {}
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                    </span>
                    Order Review
                  </h2>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {cartArray.map((product, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50/50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-white rounded-lg border border-gray-100 flex-shrink-0">
                              <img
                                src={product.image[0]}
                                alt={product.name}
                                className="w-full h-full object-cover mix-blend-multiply p-0.5"
                              />
                          </div>
                          <div>
                            <p className="font-bold text-gray-800 text-sm leading-tight">{product.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Qty: {cartItems[product._id]}</p>
                          </div>
                        </div>
                        <p className="font-bold text-gray-800">
                          {currency}{(product.offerPrice * cartItems[product._id]).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {}
              <div className="lg:col-span-1">
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm sticky top-24">
                  <h2 className="text-xl font-bold text-gray-800 mb-6">Payment Summary</h2>
                  
                  <div className="space-y-4 mb-6 pb-6 border-b border-gray-100">
                    <div className="flex justify-between text-gray-600 font-medium">
                      <span>Subtotal</span>
                      <span className="font-bold text-gray-800">{currency}{getCartAmount().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 font-medium">
                      <span>Shipping</span>
                      <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md text-sm">Free</span>
                    </div>
                    <div className="flex justify-between text-gray-600 font-medium">
                      <span>Tax (2%)</span>
                      <span className="font-bold text-gray-800">{currency}{(getCartAmount() * 2 / 100).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-8">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Total Amount To Pay</p>
                    <div className="flex justify-between items-end">
                      <span className="text-4xl font-black text-emerald-600 tracking-tight">{currency}{(getCartAmount() + getCartAmount() * 2 / 100).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {paymentOption === 'COD' && (
                      <button
                        onClick={placeOrderCOD}
                        disabled={isPlacingOrder}
                        className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98] uppercase tracking-wide disabled:opacity-70 flex items-center justify-center gap-2"
                      >
                        {isPlacingOrder ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Placing Order...
                            </>
                        ) : 'Confirm Order'}
                      </button>
                    )}
                    {paymentOption === 'Razorpay' && (
                      <button
                        onClick={() => setShowPGModal(true)}
                        disabled={isRazorpayLoading}
                        className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold shadow-sm shadow-gray-900/20 hover:bg-black transition-all duration-300 active:scale-[0.98] uppercase tracking-wide disabled:opacity-70 flex items-center justify-center gap-2"
                      >
                        {isRazorpayLoading ? (
                             <>
                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Processing...
                            </>
                        ) : (
                            <>
                                Pay Now <span className="opacity-80 mx-1">•</span> Secure
                            </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => setStage(2)}
                      className="w-full bg-white border border-gray-200 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-50 hover:text-gray-900 transition-colors uppercase tracking-wide disabled:opacity-50"
                      disabled={isPlacingOrder || isRazorpayLoading}
                    >
                      Back to Summary
                    </button>
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                      100% Secure Checkout
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {}
      {show2FAModal && (
        <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
          <div className='bg-white rounded-[2rem] p-8 sm:p-10 max-w-md w-full shadow-2xl border border-gray-100'>
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            </div>
            <h2 className='text-2xl font-bold text-gray-800 mb-2 text-center'>Verify Order</h2>
            <p className='text-gray-500 mb-8 text-center font-medium leading-relaxed'>Enter the 6-digit OTP sent to your registered email address.</p>
            
            <input
              type='text'
              placeholder='000000'
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength='6'
              className='w-full px-4 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl text-center text-3xl font-black tracking-[0.5em] outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all mb-8 placeholder-gray-300'
            />

            <div className='flex gap-3'>
              <button
                onClick={() => {
                  setShow2FAModal(false);
                  setOtpInput('');
                }}
                className='flex-1 px-4 py-3.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-bold transition-colors uppercase tracking-wide'
              >
                Cancel
              </button>
              <button
                onClick={verify2FAOTP}
                disabled={isRazorpayLoading || otpInput.length !== 6}
                className='flex-1 px-4 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-600/20 transition-all disabled:opacity-50 active:scale-[0.98] uppercase tracking-wide'
              >
                {isRazorpayLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </div>
        </div>
      )}

      {}
      {showPGModal && (
        <div className='fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in'>
          <div className='bg-white rounded-[2.5rem] p-8 sm:p-12 max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden relative'>
            {}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-50 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-50 rounded-full blur-3xl opacity-60"></div>

            <div className="relative">
                <button 
                  onClick={() => setShowPGModal(false)}
                  className="absolute -top-4 -right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>

                <div className="w-20 h-20 rounded-3xl bg-emerald-50 flex items-center justify-center mx-auto mb-8 shadow-inner">
                    <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </div>
                
                <h2 className='text-3xl font-black text-gray-900 mb-2 text-center tracking-tight'>Choose Payment Gateway</h2>
                <p className='text-gray-500 mb-10 text-center font-medium leading-relaxed max-w-[280px] mx-auto'>Select your preferred secure gateway to complete the transaction.</p>
                
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                  {}
                  <button
                    onClick={placeOrderRazorpay}
                    disabled={isRazorpayLoading}
                    className='group flex flex-col items-center p-6 bg-white border-2 border-gray-100 rounded-[2rem] hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-500 relative overflow-hidden'
                  >
                    <div className="w-full h-12 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg" 
                          alt="Razorpay" 
                          className="h-6 w-auto object-contain"
                        />
                    </div>
                    <span className="text-sm font-bold text-gray-500 group-hover:text-emerald-600 transition-colors uppercase tracking-widest">Razorpay</span>
                    
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                    </div>
                  </button>

                  {}
                  <button
                    onClick={placeOrderCashfree}
                    disabled={isRazorpayLoading}
                    className='group flex flex-col items-center p-6 bg-white border-2 border-gray-100 rounded-[2rem] hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-500 relative overflow-hidden'
                  >
                    <div className="w-full h-12 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110">
                        <img 
                          src={assets.cashfree_logo} 
                          alt="Cashfree" 
                          className="h-6 w-auto object-contain"
                        />
                    </div>
                    <span className="text-sm font-bold text-gray-500 group-hover:text-blue-600 transition-colors uppercase tracking-widest">Cashfree</span>

                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                    </div>
                  </button>
                </div>

                <div className="mt-10 flex items-center justify-center gap-3 py-4 px-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">End-to-end Encrypted Payment</p>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
