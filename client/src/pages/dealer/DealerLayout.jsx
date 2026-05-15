import { Link, NavLink, Outlet } from "react-router-dom";
import { assets } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

const DealerLayout = () => {

    const { axios, navigate } = useAppContext();
    const [dealer, setDealer] = useState(null);

    const fetchDealerProfile = async () => {
        const dealerId = localStorage.getItem('dealerId');
        if (dealerId) {
            try {
                const { data } = await axios.get(`/api/dealer/dealer-profile/${dealerId}`);
                if (data.success) {
                    setDealer(data.dealer);
                }
            } catch (error) {
                console.error("Error fetching dealer profile:", error);
            }
        }
    };

    useEffect(() => {
        fetchDealerProfile();
    }, []);

    const sidebarLinks = [
        { name: "Add Product", path: "/dealer", icon: assets.add_icon },
        { name: "Product List", path: "/dealer/product-list", icon: assets.product_list_icon },
        { name: "Category List", path: "/dealer/category-list", icon: assets.product_list_icon },
        { name: "Orders", path: "/dealer/orders", icon: assets.order_icon },
        { name: "Profile", path: "/dealer/profile", icon: assets.profile_icon },
    ];

    const logout = async ()=>{
        try {
            const { data } = await axios.get('/api/dealer/logout');
            if(data.success){
                localStorage.removeItem('dealerId')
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
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200">
                            {dealer ? dealer.companyName[0] : 'D'}
                        </div>
                        <div className="flex flex-col">
                            <p className="hidden md:block font-bold text-sm leading-none">Dealer Portal</p>
                            {dealer && <p className="hidden md:block text-[10px] text-gray-400 font-medium">{dealer.companyName}</p>}
                        </div>
                    </div>
                    
                    {dealer && (
                        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[10px] font-black uppercase tracking-wider shadow-sm shadow-emerald-500/5">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            {dealer.serviceArea}
                        </div>
                    )}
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
                                end={item.path === "/dealer"}
                                className={({isActive}) => `
                                    flex items-center py-3 px-4 gap-4 rounded-xl transition-all duration-300 group
                                    ${isActive 
                                        ? "bg-gradient-to-r from-blue-50 to-blue-100/50 text-blue-700 shadow-sm border border-blue-100/50 font-medium"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-blue-600 hover:translate-x-1"
                                    }`
                                }
                            >
                                <img 
                                    src={item.icon} 
                                    alt="" 
                                    className="w-6 h-6 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" 
                                />
                                <p className="md:block hidden whitespace-nowrap">{item.name}</p>
                                
                                {}
                                <div className={`ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 hidden md:block transition-opacity duration-300 ${window.location.pathname === item.path || (item.path === "/dealer" && window.location.pathname === "/dealer") ? 'opacity-100' : 'opacity-0'}`}></div>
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

export default DealerLayout;
