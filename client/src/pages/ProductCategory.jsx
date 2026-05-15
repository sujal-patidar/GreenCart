import React from 'react'
import { useAppContext } from '../context/AppContext'
import { useParams } from 'react-router-dom'
import { categories } from '../assets/assets'
import ProductCard from '../components/ProductCard'

const ProductCategory = () => {

    const { products, isInitializing } =  useAppContext()
    const { category } = useParams()

    const searchCategory = categories.find((item)=> item.path.toLowerCase() === category)

    const filteredProducts = products.filter((product)=>product.category.toLowerCase() === category)

  if (isInitializing) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50/50'>
        <div className='text-center'>
          <div className='w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
          <p className='text-gray-600 font-medium'>Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-10 bg-gray-50/50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6'>
        {searchCategory && (
          <div className='flex flex-col items-center sm:items-start mb-10'>
              <span className="text-emerald-600 font-bold text-sm tracking-widest uppercase mb-2">Category</span>
              <h1 className='text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight'>{searchCategory.text.toUpperCase()}</h1>
              <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-4"></div>
          </div>
        )}
        
        {filteredProducts.length > 0 ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6'>
              {filteredProducts.map((product)=>(
                  <ProductCard key={product._id} product={product}/>
              ))}
          </div>
        ): (
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center animate-fade-in mt-8">
              <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No products found</h3>
              <p className="text-gray-500 mb-8">We currently don't have any products in this category.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductCategory
