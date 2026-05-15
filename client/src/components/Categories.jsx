import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import fresh_fruits_image from "../assets/fresh_fruits_image.png";

const Categories = () => {
  const { navigate, axios } = useAppContext();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('/api/category/get');
        setCategories(res.data.categories); 
      } catch (error) {
        toast.error('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);
  
  return (
    <div className='mt-20 max-w-7xl mx-auto px-4 sm:px-6'>
      <div className='flex flex-col items-center sm:items-start mb-8'>
        <span className="text-emerald-600 font-bold text-sm tracking-widest uppercase mb-2">Shop By</span>
        <h2 className='text-3xl md:text-4xl font-bold text-gray-800 tracking-tight'>Categories</h2>
        <div className='w-24 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-4'></div>
      </div>
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 mt-6 gap-4 sm:gap-6'>
        {categories?.map((category, index) => (
          <div
            key={index}
            className='group cursor-pointer py-6 px-4 gap-3 rounded-2xl flex flex-col justify-center items-center bg-emerald-50/60 border border-emerald-100 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-100/50 transition-all duration-300'
            onClick={() => {
              navigate(`/products/${category.name.toLowerCase()}`);
              scrollTo(0, 0);
            }}
          >
            <img src={category.imageUrl} alt={category.name} className='group-hover:scale-110 transition-transform duration-300 max-w-24 object-contain drop-shadow-sm' />
            <p className='text-sm font-bold text-gray-700 tracking-wide text-center'>{category.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
