import React from 'react'
import ProductCard from './ProductCard'
import { useAppContext } from '../context/AppContext';

const BestAdmin = () => {
    const { products } = useAppContext();
  return (
    <div className='mt-24 max-w-7xl mx-auto px-4 sm:px-6'>
      <div className='flex flex-col items-center sm:items-start mb-8'>
        <span className="text-emerald-600 font-bold text-sm tracking-widest uppercase mb-2">Our Top Picks</span>
        <h2 className='text-3xl md:text-4xl font-bold text-gray-800 tracking-tight'>Best Sellers</h2>
        <div className='w-24 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-4'></div>
      </div>
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6 lg:grid-cols-5 mt-6'>
        {products.filter((product)=> product.inStock).slice(0,5).map((product, index)=>(
            <ProductCard key={index} product={product}/>
        ))}
        
      </div>
    </div>
  )
}

export default BestAdmin
