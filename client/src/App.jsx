import React from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import { Toaster } from "react-hot-toast";
import Footer from './components/Footer';
import { useAppContext } from './context/AppContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AllProducts from './pages/AllProducts';
import ProductCategory from './pages/ProductCategory';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import AddAddress from './pages/AddAddress';
import MyOrders from './pages/MyOrders';
import MyAddresses from './pages/MyAddresses';
import MyProfile from './pages/MyProfile';
import AdminLogin from './components/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AddProduct from './pages/admin/AddProduct';
import Loading from './components/Loading';
import AddCategory from './pages/admin/AddCategory';
import Contact from './pages/Contact';
import AdminFeedBack from './pages/admin/AdminFeedBack';
import OrderComplaints from './pages/admin/OrderComplaints';
import DealerRegister from './pages/DealerRegister';
import DealerLogin from './pages/DealerLogin';
import DealerForgotPassword from './pages/DealerForgotPassword';
import DealerRequests from './pages/admin/DealerRequests';
import AllUsers from './pages/admin/AllUsers';
import AllDealers from './pages/admin/AllDealers';
import DealerLayout from './pages/dealer/DealerLayout';
import DealerAddProduct from './pages/dealer/DealerAddProduct';
import DealerProductList from './pages/dealer/DealerProductList';
import DealerCategoryList from './pages/dealer/DealerCategoryList';
import DealerOrders from './pages/dealer/DealerOrders';
import DealerProfile from './pages/dealer/DealerProfile';
import DealerDeleteRequests from './pages/admin/DealerDeleteRequests';
import OrderDetails from './pages/OrderDetails';
import ComplaintDetails from './pages/admin/ComplaintDetails';
import ContactQueries from './pages/admin/ContactQueries';
import ContactQueryDetails from './pages/admin/ContactQueryDetails';
import EditUser from './pages/admin/EditUser';
import EditDealer from './pages/admin/EditDealer';

const App = () => {

  const location = useLocation();
  const isAdminPath = location.pathname.includes("admin");
  const isDealerPath = location.pathname.includes("dealer");
  const isAuthPath = location.pathname.includes("login") || location.pathname.includes("register") || location.pathname.includes("forgot-password");
  const {isAdmin} = useAppContext()

  return (
    <div className='text-default min-h-screen text-gray-700 bg-white'>

     {isAdminPath || isDealerPath || isAuthPath ? null : <Navbar/>} 

     <Toaster />

      <div className={`${isAdminPath || isDealerPath || isAuthPath ? "" : "px-6 md:px-16 lg:px-24 xl:px-32"}`}>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/register' element={<Register/>} />
          <Route path='/forgot-password' element={<ForgotPassword/>} />
          <Route path='/dealer-register' element={<DealerRegister/>} />
          <Route path='/dealer-login' element={<DealerLogin/>} />
          <Route path='/dealer-forgot-password' element={<DealerForgotPassword/>} />
          <Route path='/products' element={<AllProducts/>} />
          <Route path='/products/:category' element={<ProductCategory/>} />
          <Route path='/products/:category/:id' element={<ProductDetails/>} />
          <Route path='/cart' element={<Cart/>} />
          <Route path='/add-address' element={<AddAddress/>} />
          <Route path='/my-orders' element={<MyOrders/>} />
          <Route path='/order-details/:orderId' element={<OrderDetails/>} />
          <Route path='/my-addresses' element={<MyAddresses/>} />
          <Route path='/my-profile' element={<MyProfile/>} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/loader' element={<Loading/>} />
          
          <Route path='/admin' element={isAdmin ? <AdminLayout/> : <AdminLogin/>}>
            <Route index element={isAdmin ? <AddCategory/> : null} />
            <Route path='add-category' element={<AddCategory/>} />
            <Route path='feedback' element={<AdminFeedBack/>} />
            <Route path='order-complaints' element={<OrderComplaints/>} />
            <Route path='complaint/:complaintId' element={<ComplaintDetails/>} />
            <Route path='contact-queries' element={<ContactQueries/>} />
            <Route path='contact-query/:queryId' element={<ContactQueryDetails/>} />
            <Route path='dealer-requests' element={<DealerRequests/>} />
            <Route path='dealer-delete-requests' element={<DealerDeleteRequests/>} />
            <Route path='all-dealers' element={<AllDealers/>} />
            <Route path='edit-dealer/:dealerId' element={<EditDealer/>} />
            <Route path='all-users' element={<AllUsers/>} />
            <Route path='edit-user/:userId' element={<EditUser/>} />
          </Route>

          <Route path='/dealer' element={<DealerLayout/>}>
            <Route index element={<DealerAddProduct/>} />
            <Route path='product-list' element={<DealerProductList/>} />
            <Route path='category-list' element={<DealerCategoryList/>} />
            <Route path='orders' element={<DealerOrders/>} />
            <Route path='profile' element={<DealerProfile/>} />
          </Route>
        </Routes>
      </div>
     {!isAdminPath && !isDealerPath && !isAuthPath && <Footer/>}
    </div>
  )
}

export default App
