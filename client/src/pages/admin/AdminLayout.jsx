import { Link, NavLink, Outlet } from "react-router-dom";
import { assets } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AdminLayout = () => {

    const { axios, navigate } = useAppContext();

    const sidebarLinks = [
        { name: "Add Category", path: "/admin/add-category", icon: assets.add_icon },
        { name: "FeedBack", path: "/admin/feedback", icon: assets.order_icon },
        { name: "Order Complaints", path: "/admin/order-complaints", icon: assets.order_icon },
        { name: "Contact Queries", path: "/admin/contact-queries", icon: assets.order_icon },
        { name: "New Dealer Requests", path: "/admin/dealer-requests", icon: assets.add_icon },
        { name: "Dealer Delete Requests", path: "/admin/dealer-delete-requests", icon: assets.remove_icon },
        { name: "All Dealers", path: "/admin/all-dealers", icon: assets.product_list_icon },
        { name: "All Users", path: "/admin/all-users", icon: assets.product_list_icon },
    ];

    const logout = async ()=>{
        try {
            const { data } = await axios.get('/api/admin/logout');
            if(data.success){
                toast.success(data.message)
                navigate('/')
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {}
            <div className="flex items-center justify-between px-6 md:px-8 py-3 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-50 transition-all duration-300">
                <Link to='/' className="group">
                    <img src={assets.logo} alt="GreenCart Logo" className="cursor-pointer w-32 md:w-40 transition-transform duration-300 group-hover:scale-105" />
                </Link>
                <div className="flex items-center gap-4 text-gray-700">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold border border-cyan-200">
                            A
                        </div>
                        <p className="hidden md:block font-medium">Admin Panel</p>
                    </div>
                    <button 
                        onClick={logout} 
                        className="border border-gray-300 rounded-full text-sm font-medium px-5 py-1.5 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-300 active:scale-95"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {}
                <div className="md:w-64 w-20 bg-white border-r border-gray-200 h-[calc(100vh-65px)] overflow-y-auto text-base pt-6 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-40">
                    <div className="px-4 pb-2 mb-2 border-b border-gray-100 hidden md:block">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</p>
                    </div>
                    <div className="flex flex-col gap-1 px-3">
                        {sidebarLinks.map((item) => (
                            <NavLink 
                                to={item.path} 
                                key={item.name} 
                                end={item.path === "/admin"}
                                className={({isActive}) => `
                                    flex items-center py-3 px-4 gap-4 rounded-xl transition-all duration-300 group
                                    ${isActive 
                                        ? "bg-gradient-to-r from-cyan-50 to-cyan-100/50 text-cyan-700 shadow-sm border border-cyan-100/50 font-medium"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-cyan-600 hover:translate-x-1"
                                    }`
                                }
                            >
                                <img 
                                    src={item.icon} 
                                    alt="" 
                                    className={`w-6 h-6 flex-shrink-0 transition-transform duration-300 group-hover:scale-110 
                                        ${/* Depending on how assets are structured, we might need CSS filters here if they aren't SVGs we can color */ ''}
                                    `} 
                                />
                                <p className="md:block hidden whitespace-nowrap">{item.name}</p>
                                
                                {}
                                <div className={`ml-auto w-1.5 h-1.5 rounded-full bg-cyan-500 hidden md:block transition-opacity duration-300 ${window.location.pathname === item.path || (item.path === "/admin" && window.location.pathname === "/admin") ? 'opacity-100' : 'opacity-0'}`}></div>
                            </NavLink>
                        ))}
                    </div>
                </div> 
                
                {}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/50">
                    <div className="max-w-7xl mx-auto">
                        <Outlet/>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;