import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import ProductCard from "../components/ProductCard";

const ProductDetails = () => {

    const { products, navigate, currency, addToCart, user } = useAppContext()
    const { id } = useParams()
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [thumbnail, setThumbnail] = useState(null);

    const product = products.find((item) => item._id === id);

    useEffect(() => {
        if (products.length > 0) {
            let productsCopy = products.slice();
            productsCopy = productsCopy.filter((item) => product?.category === item.category && item._id !== product?._id)
            setRelatedProducts(productsCopy.slice(0, 5))
        }
    }, [products, product])

    useEffect(() => {
        setThumbnail(product?.image[0] ? product.image[0] : null)
    }, [product])

    return product && (
        <div className="min-h-screen py-10 bg-gray-50/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                
                {}
                <nav className="flex text-sm font-medium text-gray-500 mb-8" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-3">
                        <li className="inline-flex items-center">
                            <Link to="/" className="hover:text-emerald-600 transition-colors">Home</Link>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <svg className="w-4 h-4 text-gray-400 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                <Link to="/products" className="hover:text-emerald-600 transition-colors ml-1 md:ml-2">Products</Link>
                            </div>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <svg className="w-4 h-4 text-gray-400 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                <Link to={`/products/${product.category.toLowerCase()}`} className="hover:text-emerald-600 transition-colors ml-1 md:ml-2">{product.category}</Link>
                            </div>
                        </li>
                        <li aria-current="page">
                            <div className="flex items-center">
                                <svg className="w-4 h-4 text-gray-400 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                <span className="text-emerald-600 font-bold ml-1 md:ml-2">{product.name}</span>
                            </div>
                        </li>
                    </ol>
                </nav>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 sm:p-10 mb-16 animate-fade-in">
                    <div className="flex flex-col md:flex-row gap-12 lg:gap-16">
                        
                        {}
                        <div className="w-full md:w-1/2 flex gap-4 lg:gap-6 flex-col-reverse sm:flex-row">
                            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto no-scrollbar pb-2 sm:pb-0">
                                {product.image.map((image, index) => (
                                    <div 
                                        key={index} 
                                        onClick={() => setThumbnail(image)} 
                                        className={`w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-gray-50 rounded-2xl border-2 overflow-hidden cursor-pointer transition-all duration-300 ${thumbnail === image ? 'border-emerald-500 shadow-sm' : 'border-gray-100 hover:border-emerald-200'}`} 
                                    >
                                        <img src={image} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover mix-blend-multiply p-2" />
                                    </div>
                                ))}
                            </div>

                            <div className="flex-1 bg-gray-50 rounded-3xl border border-gray-100 overflow-hidden flex items-center justify-center p-8 relative group">
                                <img src={thumbnail} alt="Selected product" className="w-full max-h-[400px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                                {product.offerPrice < product.price && (
                                    <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                                        {Math.round(((product.price - product.offerPrice) / product.price) * 100)}% OFF
                                    </span>
                                )}
                            </div>
                        </div>

                        {}
                        <div className="w-full md:w-1/2 flex flex-col justify-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 mb-4 w-max uppercase tracking-wider">
                                {product.category}
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight leading-tight">{product.name}</h1>

                            <div className="flex items-center gap-1.5 mt-4">
                                {Array(5).fill('').map((_, i) => (
                                    <img key={i} src={i < 4 ? assets.star_icon : assets.star_dull_icon} alt="Star" className="w-4 h-4" />
                                ))}
                                <span className="text-sm font-bold text-gray-500 ml-2 bg-gray-50 px-2 py-0.5 rounded-md">4.0 Reviews</span>
                            </div>

                            <div className="mt-8 p-6 bg-gray-50/50 rounded-2xl border border-gray-100">
                                <div className="flex items-baseline gap-3">
                                    <span className="text-4xl font-black text-emerald-600 tracking-tight">{currency}{product.offerPrice}</span>
                                    {product.offerPrice < product.price && (
                                        <span className="text-lg text-gray-400 line-through font-medium tracking-tight">{currency}{product.price}</span>
                                    )}
                                </div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-2">Inclusive of all taxes</p>
                            </div>

                            <div className="mt-8">
                                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    About Product
                                </h3>
                                <ul className="space-y-2 text-gray-600 text-sm font-medium leading-relaxed ml-2">
                                    {product.description.map((desc, index) => (
                                        <li key={index} className="flex items-start gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 flex-shrink-0"></span>
                                            {desc}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {user ? (
                                <div className="flex flex-col sm:flex-row items-center mt-10 gap-4">
                                    <button 
                                        onClick={() => {
                                            addToCart(product._id);
                                            toast.success('Added to cart');
                                        }} 
                                        className="w-full sm:w-1/2 py-4 rounded-xl font-bold bg-white text-emerald-600 border-2 border-emerald-600 hover:bg-emerald-50 transition-colors uppercase tracking-wide flex justify-center items-center gap-2 group" 
                                    >
                                        <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                        Add to Cart
                                    </button>
                                    <button 
                                        onClick={() => { addToCart(product._id); navigate("/cart") }} 
                                        className="w-full sm:w-1/2 py-4 rounded-xl font-bold bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-[0.98] uppercase tracking-wide flex justify-center items-center gap-2 group" 
                                    >
                                        Buy Now
                                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-10 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                                        </div>
                                        <div>
                                            <p className="font-bold text-amber-900">Login Required</p>
                                            <p className="text-sm font-medium text-amber-700">Please login to purchase items</p>
                                        </div>
                                    </div>
                                    <button onClick={() => navigate('/login')} className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-sm transition-colors uppercase text-sm tracking-wide">
                                        Login
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {}
                {relatedProducts.length > 0 && (
                    <div className="mt-20 mb-10">
                        <div className="flex flex-col items-center mb-10">
                            <span className="text-emerald-600 font-bold text-sm tracking-widest uppercase mb-2">Discover More</span>
                            <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Related Products</h2>
                            <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-4"></div>
                        </div>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
                            {relatedProducts.filter((product) => product.inStock).map((product, index) => (
                                <ProductCard key={index} product={product} />
                            ))}
                        </div>
                        
                        <div className="flex justify-center mt-12">
                            <button 
                                onClick={() => { navigate('/products'); scrollTo(0, 0) }} 
                                className="px-8 py-3.5 bg-white border-2 border-emerald-600 text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 transition-colors flex items-center gap-2 uppercase tracking-wide group"
                            >
                                View All Products
                                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductDetails