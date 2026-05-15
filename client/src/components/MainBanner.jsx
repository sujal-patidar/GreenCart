import React from 'react'
import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'

const MainBanner = () => {
  return (
    <div className='relative'>
      <img src={assets.main_banner_bg} alt="banner" className='w-full hidden md:block'/>
      <img src={assets.main_banner_bg_sm} alt="banner" className='w-full md:hidden'/>

      <div className='absolute inset-0 flex flex-col items-center md:items-start justify-end md:justify-center pb-24 md:pb-0 px-4 md:pl-18 lg:pl-24'>
        <h1 className='text-3xl md:text-4xl lg:text-5xl font-bold text-center md:text-left max-w-72 md:max-w-80 lg:max-w-105 leading-tight lg:leading-15'
        >Freshness You Can Trust, Savings You will Love! </h1>

      <div className='flex items-center mt-6 font-bold text-sm tracking-wide uppercase'>
        <Link to={"/products"} className='group flex items-center gap-2 px-7 md:px-9 py-3.5 bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all active:scale-[0.98] rounded-xl text-white cursor-pointer'>
        Shop now
        <img className='md:hidden transition-transform group-focus:translate-x-1' src={assets.white_arrow_icon} alt="arrow" />
        </Link>

        <Link to={"/products"} className='group hidden md:flex items-center gap-2 px-9 py-3.5 cursor-pointer text-gray-700 hover:text-emerald-600 transition-colors'>
        Explore deals
        <img className='transition-transform group-hover:translate-x-1' src={assets.black_arrow_icon} alt="arrow" />
        </Link>
      </div>
      </div>
    </div>
  )
}

export default MainBanner
