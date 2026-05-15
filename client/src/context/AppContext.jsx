import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const AppContext = createContext();

export const AppContextProvider = ({children})=>{

    const currency = import.meta.env.VITE_CURRENCY;

    const navigate = useNavigate();
    const [user, setUser] = useState(null)
    const [isAdmin, setIsAdmin] = useState(false)
    const [products, setProducts] = useState([])
    const [userArea, setUserArea] = useState(null) 
    const [isLoadingArea, setIsLoadingArea] = useState(false) 

    const [cartItems, setCartItems] = useState(() => {
        
        const savedCart = localStorage.getItem('cartItems')
        return savedCart ? JSON.parse(savedCart) : {}
    })
    const [searchQuery, setSearchQuery] = useState({})

  const fetchAdmin = async ()=>{
    try {
        const {data} = await axios.get('/api/admin/is-auth');
        if(data.success){
            setIsAdmin(true)
        }else{
            setIsAdmin(false)
        }
    } catch (error) {
        setIsAdmin(false)
    }
  }

  const logoutUser = async () => {
    try {
        const { data } = await axios.post('/api/user/logout')
        if (data.success) {
            setUser(null)
            setUserArea(null)
            setProducts([])
            setCartItems({})
            localStorage.removeItem('cartItems')
        }
    } catch (error) {
        
        setUser(null)
        setUserArea(null)
        setProducts([])
        setCartItems({})
        localStorage.removeItem('cartItems')
    }
  }

const fetchUser = async ()=>{
    try {
        const {data} = await axios.get('/api/user/is-auth');
        if (data.success){
            setUser(data.user)
            
            const localCart = JSON.parse(localStorage.getItem('cartItems') || '{}')
            const serverCart = data.user.cartItems || {}
            const mergedCart = { ...serverCart, ...localCart }
            setCartItems(mergedCart)

            await fetchUserArea();
        } else {
            setUser(null)
            setUserArea(null)
            await fetchProducts();
        }
    } catch (error) {
        setUser(null)
        setUserArea(null)
        await fetchProducts();
    }
}

const fetchUserArea = async () => {
    setIsLoadingArea(true);
    try {
        const { data } = await axios.get('/api/address/get');
        if (data.success && data.addresses && data.addresses.length > 0) {
            
            const defaultAddress = data.addresses.find(addr => addr.isDefault) || data.addresses[0];
            
            if (defaultAddress.area) {
                setUserArea(defaultAddress.area);
                
                await fetchProductsByArea(defaultAddress.area);
            } else {
                setUserArea(null);
                await fetchProducts();
            }
        } else {
            
            setUserArea(null);
            await fetchProducts();
        }
    } catch (error) {
        
        setUserArea(null);
        await fetchProducts();
    } finally {
        setIsLoadingArea(false);
    }
}

    const fetchProducts = async ()=>{
        try {
            const { data } = await axios.get('/api/product/list')
            if(data.success){
                setProducts(data.products)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const fetchProductsByArea = async (area) => {
        try {
            const { data } = await axios.post('/api/product/by-area', { area });
            if (data.success) {
                setProducts(data.products);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    const refreshProductsByArea = async (newArea) => {
        setUserArea(newArea);
        await fetchProductsByArea(newArea);
    }

const addToCart = (itemId)=>{
    let cartData = structuredClone(cartItems);

    if(cartData[itemId]){
        cartData[itemId] += 1;
    }else{
        cartData[itemId] = 1;
    }
    setCartItems(cartData);
    toast.success("Added to Cart")
}

  const updateCartItem = (itemId, quantity)=>{
    let cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;
    setCartItems(cartData)
    toast.success("Cart Updated")
  }

const removeFromCart = (itemId)=>{
    let cartData = structuredClone(cartItems);
    if(cartData[itemId]){
        cartData[itemId] -= 1;
        if(cartData[itemId] === 0){
            delete cartData[itemId];
        }
    }
    toast.success("Quantity decreased")
    setCartItems(cartData)
}

const deleteProductFromCart = (itemId)=>{
    let cartData = structuredClone(cartItems);
    if(cartData[itemId]){
        delete cartData[itemId];
    }
    toast.success("Removed from Cart")
    setCartItems(cartData)
}

  const getCartCount = ()=>{
    let totalCount = 0;
    for(const itemId in cartItems){
        const itemExists = products.find((product) => product._id === itemId);
        if (itemExists) {
            totalCount += cartItems[itemId];
        }
    }
    return totalCount;
  }
  
  const getCartAmount = () => {
      let totalAmount = 0;
      for (const items in cartItems) {
          let itemInfo = products.find((product) => product._id === items);
          if (itemInfo && cartItems[items] > 0) {
              totalAmount += itemInfo.offerPrice * cartItems[items];
          }
      }
      return Math.floor(totalAmount * 100) / 100;
  };

  useEffect(()=>{
      fetchUser()
      fetchAdmin()
  },[])

  useEffect(()=>{
      
      localStorage.setItem('cartItems', JSON.stringify(cartItems))
      
      const updateCart = async ()=>{
            try {
                const { data } = await axios.post('/api/cart/update', {cartItems})
                if (!data.success){
                    toast.error(data.message)
                }
            } catch (error) {
                toast.error(error.message)
            }
        }

        if(user){
            updateCart()
        }
    },[cartItems])

    const value = {navigate, user, setUser, setIsAdmin, isAdmin,
        products, currency, addToCart, updateCartItem, removeFromCart, deleteProductFromCart, cartItems, searchQuery, setSearchQuery, getCartAmount, getCartCount, axios, fetchProducts, setCartItems, userArea, refreshProductsByArea, fetchUserArea, logoutUser, isLoadingArea
    }

    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
}

export const useAppContext = ()=>{
    return useContext(AppContext)
}
