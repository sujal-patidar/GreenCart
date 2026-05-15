import { assets, footerLinks } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import OrderProgressBar from "./OrderProgressBar";

const Footer = () => {
    const navigate = useNavigate();
    const { axios } = useAppContext();
    const [activeModal, setActiveModal] = useState(null);
    const [trackingId, setTrackingId] = useState("");
    const [trackingLoading, setTrackingLoading] = useState(false);
    const [trackingResult, setTrackingResult] = useState(null);

    const handleLinkClick = (link) => {
        if (link.type === "route") {
            if (link.url === "/") {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                navigate("/");
            } else {
                navigate(link.url);
            }
        } else if (link.type === "modal") {
            setActiveModal(link.modalId);
            setTrackingId("");
            setTrackingResult(null);
        }
    };

    const closeModal = () => {
        setActiveModal(null);
        setTrackingId("");
        setTrackingResult(null);
    };

    const handleTrackOrder = async (e) => {
        e.preventDefault();
        if (!trackingId.trim()) {
            toast.error("Please enter an Order ID");
            return;
        }

        setTrackingLoading(true);
        try {
            const { data } = await axios.post('/api/order/track-order', { orderId: trackingId.trim() });
            if (data.success) {
                setTrackingResult(data.order);
            } else {
                toast.error(data.message || "Order not found");
                setTrackingResult(null);
            }
        } catch (error) {
            toast.error(error.message || "Failed to track order");
            setTrackingResult(null);
        } finally {
            setTrackingLoading(false);
        }
    };

    const handleTrackComplaint = async (e) => {
        e.preventDefault();
        if (!trackingId.trim()) {
            toast.error("Please enter a Ticket ID");
            return;
        }

        setTrackingLoading(true);
        try {
            
            const complaintResponse = await axios.post('/api/feedback-complain/track-complaint', { ticketId: trackingId.trim() });
            
            if (complaintResponse.data.success) {
                setTrackingResult({ ...complaintResponse.data.complaint, type: 'complaint' });
                setTrackingLoading(false);
                return;
            }

            const contactResponse = await axios.post('/api/contact/track-query', { ticketId: trackingId.trim() });
            
            if (contactResponse.data.success) {
                setTrackingResult({ ...contactResponse.data.query, type: 'contact' });
                setTrackingLoading(false);
                return;
            }

            toast.error("Ticket ID not found. Please check and try again.");
            setTrackingResult(null);
        } catch (error) {
            toast.error(error.message || "Failed to track ticket");
            setTrackingResult(null);
        } finally {
            setTrackingLoading(false);
        }
    };

    const modalContent = {
        offers: {
            title: "Offers & Deals",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        At GreenCart, we believe in making quality groceries affordable for everyone. That's why we regularly bring you exciting offers and deals on your favorite products!
                    </p>
                    <div className="bg-green-50 border-l-4 border-primary p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-2">Current Offers:</h4>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li>• <strong>Fresh Start:</strong> Get up to 20% off on fresh fruits and vegetables</li>
                            <li>• <strong>Dairy Delight:</strong> Special discounts on milk, paneer, and dairy products</li>
                            <li>• <strong>Weekend Specials:</strong> Exclusive deals every Saturday and Sunday</li>
                            <li>• <strong>First Order Bonus:</strong> New customers get flat 15% off on their first purchase</li>
                        </ul>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                        Our dealers work directly with local farmers and suppliers to bring you the best prices without compromising on quality. Check our homepage regularly for seasonal offers, flash sales, and combo deals that help you save more on your grocery shopping.
                    </p>
                    <p className="text-sm text-gray-600 italic">
                        Pro tip: Subscribe to our newsletter to get notified about exclusive deals and early access to sales!
                    </p>
                </div>
            )
        },
        faqs: {
            title: "Frequently Asked Questions",
            content: (
                <div className="space-y-4">
                    <div className="border-b pb-4">
                        <h4 className="font-semibold text-gray-800 mb-2">How does GreenCart work?</h4>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            GreenCart connects you with local dealers who source fresh groceries directly from farmers and suppliers. Simply browse products, add them to your cart, and place your order. Our dealers process and deliver your groceries fresh to your doorstep.
                        </p>
                    </div>
                    <div className="border-b pb-4">
                        <h4 className="font-semibold text-gray-800 mb-2">What areas do you deliver to?</h4>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            We currently serve Old Ahmedabad and New Ahmedabad areas. Our network of dealers ensures quick delivery across these zones. We're constantly expanding to reach more neighborhoods!
                        </p>
                    </div>
                    <div className="border-b pb-4">
                        <h4 className="font-semibold text-gray-800 mb-2">How fresh are the products?</h4>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            Freshness is our priority! Our dealers source products daily from trusted suppliers and farmers. Vegetables and fruits are handpicked, and dairy products are delivered within hours of procurement to ensure maximum freshness.
                        </p>
                    </div>
                    <div className="border-b pb-4">
                        <h4 className="font-semibold text-gray-800 mb-2">Can I track my order?</h4>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            Yes! Once your order is placed, you can track it through the "My Orders" section. You'll receive updates at each stage: Order Placed, Packing, Out for Delivery, and Delivered.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2">What if I have an issue with my order?</h4>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            We're here to help! You can raise a complaint directly from your order details page. Our admin team reviews all complaints promptly and works with dealers to resolve issues quickly. You can also track your complaint status anytime.
                        </p>
                    </div>
                </div>
            )
        },
        delivery: {
            title: "Delivery Information",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        At GreenCart, we've designed a seamless delivery process to ensure your groceries reach you fresh and on time. Here's how it works:
                    </p>
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-3">Our 3-Stage Delivery Process:</h4>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">1</div>
                                <div>
                                    <h5 className="font-semibold text-gray-800">Order Placed & Packing</h5>
                                    <p className="text-sm text-gray-700">Once you place your order, it's immediately sent to your nearest dealer. They carefully select and pack your items, ensuring quality at every step.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">2</div>
                                <div>
                                    <h5 className="font-semibold text-gray-800">Out for Delivery</h5>
                                    <p className="text-sm text-gray-700">Your order is dispatched with our delivery partner. You'll receive real-time updates as your groceries make their way to you.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">3</div>
                                <div>
                                    <h5 className="font-semibold text-gray-800">Delivered</h5>
                                    <p className="text-sm text-gray-700">Your fresh groceries are delivered right to your doorstep. Inspect your order and enjoy your shopping experience!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                        Our dealer-to-customer model ensures faster delivery times and fresher products. Most orders are delivered within 2-4 hours of placement, depending on your location and dealer availability.
                    </p>
                    <p className="text-sm text-gray-600 italic">
                        Track your order status anytime from the "My Orders" section in your profile!
                    </p>
                </div>
            )
        },
        return: {
            title: "Return & Refund Policy",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        Your satisfaction is our top priority. If you're not completely happy with your order, we're here to make it right!
                    </p>
                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-2">How to Request a Return or Refund:</h4>
                        <ol className="space-y-2 text-sm text-gray-700 list-decimal list-inside">
                            <li>Go to your <strong>"My Orders"</strong> section</li>
                            <li>Find the order you want to return or get a refund for</li>
                            <li>Click on <strong>"Raise Complaint"</strong> button</li>
                            <li>Select the issue type (damaged product, wrong item, quality issue, etc.)</li>
                            <li>Provide details and upload photos if needed</li>
                            <li>Submit your complaint</li>
                        </ol>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">What Happens Next?</h5>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                Our admin team reviews your complaint within 24 hours. We work directly with the dealer to verify the issue and process your request. You'll receive email updates at each stage of the complaint resolution.
                            </p>
                        </div>
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">Refund Timeline:</h5>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                Once approved, refunds are processed within 3-5 business days. For online payments, the amount is credited back to your original payment method. For COD orders, we'll coordinate an alternative refund method.
                            </p>
                        </div>
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">Track Your Complaint:</h5>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                You can track the status of your complaint anytime from your order details page. We keep you informed throughout the entire process.
                            </p>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 italic">
                        Note: Please raise complaints within 24 hours of delivery for faster resolution.
                    </p>
                </div>
            )
        },
        trackOrder: {
            title: "Track Your Order",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        Enter your Order ID to track your shipment in real-time. You can find your Order ID in the order confirmation email or in your order history.
                    </p>
                    <form onSubmit={handleTrackOrder} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-800 mb-2">Order ID</label>
                            <input
                                type="text"
                                value={trackingId}
                                onChange={(e) => setTrackingId(e.target.value)}
                                placeholder="Enter your Order ID (e.g., 67e2589a8f87e63366786400)"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={trackingLoading}
                            className="w-full bg-primary hover:bg-primary-dull text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
                        >
                            {trackingLoading ? "Tracking..." : "Track Order"}
                        </button>
                    </form>

                    {trackingResult && trackingResult.address && (
                        <div className="mt-6 border-t pt-6">
                            <h4 className="font-bold text-lg text-gray-800 mb-4">Order Details</h4>
                            <div className="space-y-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-gray-600">Order ID</p>
                                            <p className="font-semibold text-gray-800 text-xs break-all">{trackingResult._id}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Order Date</p>
                                            <p className="font-semibold text-gray-800">{new Date(trackingResult.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Total Amount</p>
                                            <p className="font-semibold text-gray-800">₹{trackingResult.amount}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Payment Type</p>
                                            <p className="font-semibold text-gray-800">{trackingResult.paymentType}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Payment Status</p>
                                            <p className={`font-semibold ${trackingResult.isPaid ? 'text-green-600' : 'text-red-600'}`}>
                                                {trackingResult.isPaid ? 'Paid' : 'Pending'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {}
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <OrderProgressBar orderStatus={trackingResult.orderStatus || 'placed'} />
                                </div>

                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-2">Delivery Address</h5>
                                    <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                                        <p>{trackingResult.address.firstName} {trackingResult.address.lastName}</p>
                                        <p>{trackingResult.address.street}</p>
                                        <p>{trackingResult.address.city}, {trackingResult.address.state} - {trackingResult.address.zipcode}</p>
                                        <p>Phone: {trackingResult.address.phone}</p>
                                    </div>
                                </div>

                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-2">Order Items ({trackingResult.items.length})</h5>
                                    <div className="space-y-2">
                                        {trackingResult.items.map((item, index) => (
                                            <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded">
                                                <img src={item.product.image[0]} alt={item.product.name} className="w-12 h-12 object-cover rounded" />
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-800 text-sm">{item.product.name}</p>
                                                    <p className="text-xs text-gray-600">Quantity: {item.quantity}</p>
                                                </div>
                                                <p className="font-semibold text-gray-800">₹{item.product.offerPrice * item.quantity}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )
        },
        trackComplaint: {
            title: "Track Your Ticket",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        Enter your Ticket ID to track your complaint or contact query status. You can find your Ticket ID in the confirmation email.
                    </p>
                    <form onSubmit={handleTrackComplaint} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-800 mb-2">Ticket ID</label>
                            <input
                                type="text"
                                value={trackingId}
                                onChange={(e) => setTrackingId(e.target.value)}
                                placeholder="Enter your Ticket ID (e.g., TICKET-20260423-A1B2C)"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={trackingLoading}
                            className="w-full bg-primary hover:bg-primary-dull text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
                        >
                            {trackingLoading ? "Tracking..." : "Track Ticket"}
                        </button>
                    </form>

                    {trackingResult && trackingResult.type === 'complaint' && trackingResult.ticketId && (
                        <div className="mt-6 border-t pt-6">
                            <h4 className="font-bold text-lg text-gray-800 mb-4">Complaint Details</h4>
                            <div className="space-y-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-gray-600">Ticket ID</p>
                                            <p className="font-semibold text-gray-800">{trackingResult.ticketId}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Submitted On</p>
                                            <p className="font-semibold text-gray-800">{new Date(trackingResult.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Order ID</p>
                                            <p className="font-semibold text-gray-800 text-xs break-all">{trackingResult.orderId}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">User Email</p>
                                            <p className="font-semibold text-gray-800 text-xs break-all">{trackingResult.userEmail}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className={`border-l-4 p-4 rounded ${
                                    trackingResult.status === 'Pending' ? 'bg-yellow-50 border-yellow-500' :
                                    trackingResult.status === 'In Process' ? 'bg-blue-50 border-blue-500' :
                                    'bg-green-50 border-green-500'
                                }`}>
                                    <p className="text-sm text-gray-600 mb-1">Current Status</p>
                                    <p className={`font-bold text-lg ${
                                        trackingResult.status === 'Pending' ? 'text-yellow-600' :
                                        trackingResult.status === 'In Process' ? 'text-blue-600' :
                                        'text-green-600'
                                    }`}>{trackingResult.status}</p>
                                </div>

                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-2">Complaint Subject</h5>
                                    <p className="bg-gray-50 p-3 rounded text-sm text-gray-700">{trackingResult.subject}</p>
                                </div>

                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-2">Description</h5>
                                    <p className="bg-gray-50 p-3 rounded text-sm text-gray-700">{trackingResult.description}</p>
                                </div>

                                {trackingResult.adminMessage && (
                                    <div className="bg-blue-50 border border-blue-200 p-4 rounded">
                                        <h5 className="font-semibold text-blue-800 mb-2">Admin Response</h5>
                                        <p className="text-sm text-gray-700">{trackingResult.adminMessage}</p>
                                    </div>
                                )}

                                <div className="bg-gray-50 p-4 rounded">
                                    <h5 className="font-semibold text-gray-800 mb-2">Status Timeline</h5>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'Pending' || trackingResult.status === 'In Process' || trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Complaint Submitted</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'In Process' || trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Under Review</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Resolved</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {trackingResult && trackingResult.type === 'contact' && (
                        <div className="mt-6 border-t pt-6">
                            <h4 className="font-bold text-lg text-gray-800 mb-4">Contact Query Details</h4>
                            <div className="space-y-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-gray-600">Ticket ID</p>
                                            <p className="font-semibold text-gray-800">{trackingResult.ticketId}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Submitted On</p>
                                            <p className="font-semibold text-gray-800">{new Date(trackingResult.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Name</p>
                                            <p className="font-semibold text-gray-800">{trackingResult.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Email</p>
                                            <p className="font-semibold text-gray-800 text-xs break-all">{trackingResult.email}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className={`border-l-4 p-4 rounded ${
                                    trackingResult.status === 'Pending' ? 'bg-yellow-50 border-yellow-500' :
                                    trackingResult.status === 'In Process' ? 'bg-blue-50 border-blue-500' :
                                    'bg-green-50 border-green-500'
                                }`}>
                                    <p className="text-sm text-gray-600 mb-1">Current Status</p>
                                    <p className={`font-bold text-lg ${
                                        trackingResult.status === 'Pending' ? 'text-yellow-600' :
                                        trackingResult.status === 'In Process' ? 'text-blue-600' :
                                        'text-green-600'
                                    }`}>{trackingResult.status}</p>
                                </div>

                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-2">Your Message</h5>
                                    <p className="bg-gray-50 p-3 rounded text-sm text-gray-700">{trackingResult.message}</p>
                                </div>

                                {trackingResult.adminMessage && (
                                    <div className="bg-blue-50 border border-blue-200 p-4 rounded">
                                        <h5 className="font-semibold text-blue-800 mb-2">Admin Response</h5>
                                        <p className="text-sm text-gray-700">{trackingResult.adminMessage}</p>
                                    </div>
                                )}

                                <div className="bg-gray-50 p-4 rounded">
                                    <h5 className="font-semibold text-gray-800 mb-2">Status Timeline</h5>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'Pending' || trackingResult.status === 'In Process' || trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Query Submitted</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'In Process' || trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Under Review</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${trackingResult.status === 'Completed' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                            <span className="text-gray-700">Resolved</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )
        },
        payment: {
            title: "Payment Methods",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        GreenCart offers flexible and secure payment options to make your shopping experience convenient and hassle-free.
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                <h4 className="font-semibold text-gray-800">Cash on Delivery (COD)</h4>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                Pay with cash when your order is delivered to your doorstep. Simple, convenient, and trusted by thousands of customers.
                            </p>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                                <h4 className="font-semibold text-gray-800">Online Payment</h4>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                Pay securely online using our Razorpay or Cashfree payment gateways. Fast, safe, and encrypted transactions.
                            </p>
                        </div>
                    </div>
                    <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-2">Our Gateways Accept:</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>All UPI Apps (GPay, PhonePe, Paytm)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>Credit Cards (Visa, Mastercard, Amex)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>Debit Cards (All major banks)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>Digital Wallets (Paytm, Mobikwik)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>Net Banking (All banks)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4 flex-shrink-0 text-purple-600' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' /></svg>
                                <span>EMI Options Available</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded">
                        <h5 className="font-semibold text-gray-800 mb-2">Security & Safety:</h5>
                        <p className="text-sm text-gray-700 leading-relaxed">
                            All online transactions are secured with 256-bit SSL encryption. We never store your card details. Our partners (Razorpay & Cashfree) are PCI DSS compliant, ensuring your payment information is always protected.
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-8 mt-6 border-t pt-6 opacity-70 grayscale hover:grayscale-0 transition-all duration-300">
                        <img 
                            src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg" 
                            alt="Razorpay" 
                            className="h-5 w-auto object-contain" 
                        />
                        <div className="h-6 w-[1.5px] bg-gray-200"></div>
                        <img 
                            src={assets.cashfree_logo} 
                            alt="Cashfree" 
                            className="h-5 w-auto object-contain" 
                        />
                    </div>

                    <p className="text-sm text-gray-600 italic text-center mt-4">
                        Choose the payment method that works best for you at checkout!
                    </p>
                </div>
            )
        },
        complaints: {
            title: "Track Your Complaints",
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        We take your concerns seriously and ensure every complaint is addressed promptly. Here's how you can track and manage your complaints:
                    </p>
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-3">How to Track Your Complaints:</h4>
                        <ol className="space-y-2 text-sm text-gray-700 list-decimal list-inside">
                            <li>Navigate to <strong>"My Orders"</strong> from your profile menu</li>
                            <li>Click on the order for which you raised a complaint</li>
                            <li>View the complaint status and admin responses</li>
                            <li>Check your email for detailed updates at each stage</li>
                        </ol>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">Complaint Stages:</h5>
                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                    <span className="text-yellow-600 font-bold">•</span>
                                    <span><strong>Pending:</strong> Your complaint has been received and is awaiting admin review</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="text-blue-600 font-bold">•</span>
                                    <span><strong>In Process:</strong> Admin is actively working on resolving your issue</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="text-green-600 font-bold">•</span>
                                    <span><strong>Completed:</strong> Your complaint has been resolved</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">Email Notifications:</h5>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                You'll receive email updates whenever your complaint status changes. Our admin team may also send you messages with additional information or resolution details.
                            </p>
                        </div>
                        <div>
                            <h5 className="font-semibold text-gray-800 mb-1">Need More Help?</h5>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                If you have questions about your complaint or need urgent assistance, you can contact us through the "Contact Us" page. Our support team is here to help!
                            </p>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 italic">
                        Average complaint resolution time: 24-48 hours
                    </p>
                </div>
            )
        }
    };

    return (
        <>
            <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-24 bg-primary/10">
                <div className="flex flex-col md:flex-row items-start justify-between gap-10 py-10 border-b border-gray-500/30 text-gray-500">
                    <div>
                        <img className="w-34 md:w-32" src={assets.logo} alt="logo" />
                        <p className="max-w-[410px] mt-6">
                            We deliver fresh groceries and snacks straight to your door. Trusted by thousands, we aim to make your shopping experience simple and affordable.</p>
                    </div>
                    <div className="flex flex-wrap justify-between w-full md:w-[45%] gap-5">
                        {footerLinks.map((section, index) => (
                            <div key={index}>
                                <h3 className="font-semibold text-base text-gray-900 md:mb-5 mb-2">{section.title}</h3>
                                {section.title === "Partner Login" ? (
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => navigate('/admin')}
                                            className="block w-full px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-cyan-600 to-cyan-800 rounded hover:from-cyan-700 hover:to-cyan-900 transition"
                                        >
                                            Admin Login
                                        </button>
                                        <button
                                            onClick={() => navigate('/dealer-login')}
                                            className="block w-full px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-800 rounded hover:from-blue-700 hover:to-blue-900 transition"
                                        >
                                            Dealer Login
                                        </button>
                                    </div>
                                ) : (
                                    <ul className="text-sm space-y-1">
                                        {section.links.map((link, i) => (
                                            <li key={i}>
                                                <button
                                                    onClick={() => handleLinkClick(link)}
                                                    className="hover:underline transition text-left"
                                                >
                                                    {link.text}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <p className="py-4 text-center text-sm md:text-base text-gray-500/80">
                    Copyright {new Date().getFullYear()} © GreatStack.dev All Right Reserved.
                </p>
            </div>

            {}
            {activeModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={closeModal}>
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-800">{modalContent[activeModal]?.title}</h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700 transition"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="px-6 py-6">
                            {modalContent[activeModal]?.content}
                        </div>
                        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
                            <button
                                onClick={closeModal}
                                className="w-full bg-primary hover:bg-primary-dull text-white font-semibold py-3 rounded-lg transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Footer