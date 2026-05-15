import React, { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const DealerProductList = () => {
    const { axios, currency } = useAppContext()
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [toggling, setToggling] = useState({})

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const dealerId = localStorage.getItem('dealerId')
            if (!dealerId) {
                toast.error('Dealer ID not found. Please login again.')
                return
            }
            const { data } = await axios.post('/api/product/dealer-products', { dealerId })
            if (data.success) {
                setProducts(data.products)
            }
        } catch (error) {
            toast.error('Failed to fetch products')
        } finally {
            setLoading(false)
        }
    }

    const toggleStock = async (productId, currentStock) => {
        setToggling(prev => ({ ...prev, [productId]: true }))
        try {
            const { data } = await axios.post('/api/product/toggle-stock', {
                productId,
                inStock: !currentStock
            })
            if (data.success) {
                setProducts(products.map(p => 
                    p._id === productId ? { ...p, inStock: !currentStock } : p
                ))
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to update stock')
        } finally {
            setToggling(prev => ({ ...prev, [productId]: false }))
        }
    }

    const filteredProducts = products
        .filter(product => {
            if (filter === 'all') return true
            return product.status === filter
        })
        .filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        )

    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-7xl mx-auto space-y-8'>
                {}
                <div>
                    <h2 className='text-2xl font-bold text-gray-800'>Product List</h2>
                    <p className='text-gray-500 mt-1'>Manage your {products.length} listed products and inventory</p>
                </div>

                {}
                <div className='bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 justify-between items-center'>
                    <div className='w-full lg:w-96'>
                        <div className="relative">
                            <input
                                type='text'
                                placeholder='Search product or category...'
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className='w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300'
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>
                    </div>
                    <div className='flex gap-2 flex-wrap'>
                        {['all', 'approved', 'pending', 'rejected'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 text-sm ${
                                    filter === status
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'bg-gray-50/80 text-gray-600 hover:bg-gray-100 border border-gray-200/50'
                                }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {}
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                    {loading ? (
                        <div className='col-span-full bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm'>
                            <div className="flex flex-col items-center justify-center">
                                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                                <p className='text-gray-500 font-medium'>Loading products...</p>
                            </div>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className='col-span-full bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm'>
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800">No products found</h3>
                            <p className='text-gray-500 mt-1'>Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        filteredProducts.map(product => (
                            <div key={product._id} className='bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 group flex flex-col'>
                                <div className='relative overflow-hidden aspect-[4/3]'>
                                    <img
                                        src={product.image[0]}
                                        alt={product.name}
                                        className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-110'
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <span className={`absolute top-3 right-3 px-3 py-1 rounded-lg text-xs font-bold backdrop-blur-md shadow-sm border ${
                                        product.status === 'approved' ? 'bg-emerald-500/90 text-white border-emerald-400' :
                                        product.status === 'pending' ? 'bg-amber-500/90 text-white border-amber-400' :
                                        'bg-red-500/90 text-white border-red-400'
                                    }`}>
                                        {product.status.toUpperCase()}
                                    </span>
                                </div>
                                
                                <div className='p-5 flex-1 flex flex-col'>
                                    <div className="mb-3">
                                        <p className='text-xs font-bold text-blue-600 uppercase tracking-wider mb-1'>{product.category}</p>
                                        <h3 className='font-bold text-gray-800 line-clamp-2 leading-tight'>{product.name}</h3>
                                    </div>
                                    
                                    <div className='flex items-center justify-between mb-4 mt-auto'>
                                        <div>
                                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5'>Price</p>
                                            <p className='font-bold text-gray-900 text-lg'>{currency}{product.offerPrice}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className='text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5'>Stock</p>
                                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md ${product.inStock ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                                {product.inStock ? 'In Stock' : 'Out'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {}
                                    <div className='flex items-center justify-between pt-4 border-t border-gray-100'>
                                        <span className='text-xs font-bold text-gray-500 uppercase tracking-wide'>Mark Out of Stock</span>
                                        <label className='relative inline-flex items-center cursor-pointer'>
                                            <input 
                                                type='checkbox' 
                                                checked={!product.inStock}
                                                onChange={() => toggleStock(product._id, product.inStock)}
                                                disabled={toggling[product._id]}
                                                className='sr-only peer'
                                            />
                                            <div className='w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 transition-colors'></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default DealerProductList
