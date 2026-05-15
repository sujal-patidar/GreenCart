import React, { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Navbar = () => {
  const [open, setOpen] = React.useState(false)
  const { user, setUser, navigate, setSearchQuery, searchQuery, getCartCount, axios, setCartItems } = useAppContext();

  const logout = async () => {
    try {
      const { data } = await axios.get('/api/user/logout')
      if (data.success) {
        toast.success(data.message)
        setUser(null);
        
        navigate('/')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (searchQuery.length > 0) {
      navigate("/products")
    }
  }, [searchQuery])

  return (
    <nav className="flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b border-gray-300 bg-white relative transition-all">

      <NavLink to='/' onClick={() => setOpen(false)}>
        <img className="h-9" src={assets.logo} alt="logo" />
      </NavLink>

      <div className="hidden sm:flex items-center gap-8">
        <NavLink to='/'>Home</NavLink>
        <NavLink to='/products'>All Product</NavLink>
        <NavLink to='/contact'>Contact</NavLink>

        <div className="hidden lg:flex items-center text-sm gap-2 border border-gray-300 px-3 rounded-full">
          <input onChange={(e) => setSearchQuery(e.target.value)} className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500" type="text" placeholder="Search products" />
          <img src={assets.search_icon} alt='search' className='w-4 h-4' />
        </div>

        {user && (
          <div onClick={() => navigate("/cart")} className="relative cursor-pointer">
            <img src={assets.nav_cart_icon} alt='cart' className='w-6 opacity-80' />
            <button className="absolute -top-2 -right-3 text-xs text-white bg-primary w-[18px] h-[18px] rounded-full">{getCartCount()}</button>
          </div>
        )}

        {!user ? (
          <div className='flex gap-2'>
            <button onClick={() => navigate('/login')} className="cursor-pointer px-6 py-2 border-2 border-primary text-primary hover:bg-primary/5 transition rounded-full font-semibold">
              Login
            </button>
            <button onClick={() => navigate('/register')} className="cursor-pointer px-6 py-2 bg-primary hover:bg-primary-dull transition text-white rounded-full font-semibold">
              Register
            </button>
          </div>
        ) : (
            <div className='relative group'>
              <img src={assets.profile_icon} className='w-10' alt="" />
              <ul className='hidden group-hover:block absolute top-10 right-0 bg-white shadow border border-gray-200 py-2.5 w-36 rounded-md text-sm z-40'>
                <li onClick={() => navigate("/my-profile")} className='p-1.5 pl-3 hover:bg-primary/10 cursor-pointer'>My Profile</li>
                <li onClick={() => navigate("/my-orders")} className='p-1.5 pl-3 hover:bg-primary/10 cursor-pointer'>My Orders</li>
                <li onClick={() => navigate("/my-addresses")} className='p-1.5 pl-3 hover:bg-primary/10 cursor-pointer'>My Addresses</li>
                <li onClick={logout} className='p-1.5 pl-3 hover:bg-primary/10 cursor-pointer'>Logout</li>
              </ul>
            </div>
          )}
      </div>

      <div className='flex items-center gap-6 sm:hidden'>
        {user && (
          <div onClick={() => navigate("/cart")} className="relative cursor-pointer">
            <img src={assets.nav_cart_icon} alt='cart' className='w-6 opacity-80' />
            <button className="absolute -top-2 -right-3 text-xs text-white bg-primary w-[18px] h-[18px] rounded-full">{getCartCount()}</button>
          </div>
        )}
        <button onClick={() => open ? setOpen(false) : setOpen(true)} aria-label="Menu" className="">
          <img src={assets.menu_icon} alt='menu' />
        </button>
      </div>

      {open && (
          <div className={`${open ? 'flex' : 'hidden'} absolute top-[60px] left-0 w-full bg-white shadow-md py-4 flex-col items-start gap-2 px-5 text-sm md:hidden`}>
            <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
            <NavLink to="/products" onClick={() => setOpen(false)}>All Product</NavLink>
            {user &&
              <NavLink to="/my-orders" onClick={() => setOpen(false)}>My Orders</NavLink>
            }
            <NavLink to="/contact" onClick={() => setOpen(false)}>Contact</NavLink>

            {!user ? (
              <div className='flex gap-2 w-full mt-2'>
                <button onClick={() => {
                  setOpen(false);
                  navigate('/login');
                }} className="flex-1 cursor-pointer px-4 py-2 border-2 border-primary text-primary hover:bg-primary/5 transition rounded-full text-sm font-semibold">
                  Login
                </button>
                <button onClick={() => {
                  setOpen(false);
                  navigate('/register');
                }} className="flex-1 cursor-pointer px-4 py-2 bg-primary hover:bg-primary-dull transition text-white rounded-full text-sm font-semibold">
                  Register
                </button>
              </div>
            ) : (
              <button onClick={logout} className="cursor-pointer px-6 py-2 mt-2 bg-primary hover:bg-primary-dull transition text-white rounded-full text-sm">
                Logout
              </button>
            )}
          </div>
        )}
    </nav>
  )
}

export default Navbar
