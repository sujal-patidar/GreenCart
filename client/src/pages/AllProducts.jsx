import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import ProductCard from '../components/ProductCard'

const AllProducts = () => {

    const {products, searchQuery, userArea, user, navigate, isLoadingArea } = useAppContext()
    const [filteredProducts, setFilteredProducts] = useState([])

    useEffect(()=>{
        if(searchQuery.length > 0){
            setFilteredProducts(products.filter(
                product => product.name.toLowerCase().includes(searchQuery.toLowerCase())
            ))}else{
                setFilteredProducts(products)
            }
    },[products, searchQuery])

  return (
    <div className='min-h-screen py-10 bg-gray-50/50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6'>
          <div className='flex flex-col items-center sm:items-start mb-10'>
            <span className="text-emerald-600 font-bold text-sm tracking-widest uppercase mb-2">Explore Catalog</span>
            <h1 className='text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight'>All Products</h1>
            {userArea ? (
              <p className='text-sm text-gray-600 mt-2 flex items-center gap-2'>
                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Showing products available in <span className="font-semibold text-emerald-700">{userArea}</span>
              </p>
            ) : user && !isLoadingArea ? (
              <p className='text-sm text-amber-600 mt-2 flex items-center gap-2'>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Add a delivery address to see area-specific products
              </p>
            ) : null}
            <div className='w-24 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-4'></div>
          </div>

          {}
          {user && !userArea && !isLoadingArea && (
            <div className='bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-6 mb-8 shadow-sm'>
              <div className='flex items-start gap-4'>
                <div className='bg-amber-100 p-3 rounded-xl flex-shrink-0'>
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className='flex-1'>
                  <h3 className='text-lg font-bold text-gray-800 mb-1'>Add Your Delivery Address</h3>
                  <p className='text-sm text-gray-600 mb-4'>
                    You're currently viewing all products. Add your delivery address to see products available in your area and place orders.
                  </p>
                  <button
                    onClick={() => navigate('/add-address')}
                    className='bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 inline-flex items-center gap-2 shadow-sm shadow-emerald-600/20'
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Add Address Now
                  </button>
                </div>
              </div>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6'>
              {filteredProducts.filter((product)=> product.inStock).map((product, index)=>(
                <ProductCard key={index} product={product}/>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center animate-fade-in mt-8">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No products found</h3>
              <p className="text-gray-500 mb-8">Try adjusting your search criteria.</p>
            </div>
          )}
      </div>
    </div>
  )
}

export default AllProducts
