import React, { useState, useEffect } from 'react'
import { assets } from '../../assets/assets';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const DealerAddProduct = () => {

    const [files, setFiles] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [offerPrice, setOfferPrice] = useState('');
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const [productList, setProductList] = useState([]);

    const { axios, currency } = useAppContext();

    // Get dealer ID from localStorage
    const dealerId = localStorage.getItem('dealerId')

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get('/api/category/get');
            if (data.success) {
                setCategories(data.categories);
            }
        } catch (error) {
        }
    };

    const fetchProducts = async () => {
        try {
            const { data } = await axios.post('/api/product/dealer-products', { dealerId })
            if (data.success) {
                setProductList(data.products);
            }
        } catch (error) {
        }
    };

    useEffect(() => {
        if (!dealerId) {
            toast.error('Dealer ID not found. Please login again.')
            return
        }
        fetchCategories();
        fetchProducts();
    }, [dealerId]);

    const onSubmitHandler = async (event) => {
        try {
            event.preventDefault();

            const productData = {
                name,
                description: description.split('\n'),
                category,
                price,
                offerPrice
            }

            const formData = new FormData();
            formData.append('productData', JSON.stringify(productData));
            formData.append('dealerId', dealerId)
            for (let i = 0; i < files.length; i++) {
                if(files[i]) formData.append('images', files[i]);
            }

            const { data } = editingId 
                ? await axios.put(`/api/product/dealer-update/${editingId}`, formData)
                : await axios.post('/api/product/dealer-add', formData)

            if (data.success) {
                toast.success(data.message);
                setName('');
                setDescription('');
                setCategory('');
                setPrice('');
                setOfferPrice('');
                setFiles([]);
                setEditingId(null);
                fetchProducts();
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    }

    const handleEdit = (product) => {
        setName(product.name);
        setDescription(product.description.join('\n'));
        setCategory(product.category);
        setPrice(product.price);
        setOfferPrice(product.offerPrice);
        setEditingId(product._id);
        setFiles([]);
        scrollTo(0,0);
    };

    const handleDelete = async (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Are you sure you want to delete this product?</p>
              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    toast.dismiss(t.id);
                    try {
                        const { data } = await axios.post('/api/product/dealer-delete', { id });
                        if (data.success) {
                            toast.success(data.message);
                            fetchProducts();
                        } else {
                            toast.error(data.message);
                        }
                    } catch (error) {
                        toast.error(error.message);
                    }
                  }}
                  className="bg-red-500 text-white px-3 py-1 rounded text-xs"
                >
                  Delete
                </button>
                <button 
                  onClick={() => toast.dismiss(t.id)}
                  className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          ), { duration: 5000 });
    };

    return (
        <div className="flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in">
            <div className="max-w-7xl mx-auto space-y-8">
                {}
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Manage Products</h1>
                    <p className='text-gray-500 mt-1'>Add new products and manage your existing inventory</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {}
                    <div className="lg:col-span-5 xl:col-span-4 space-y-6">
                        <form onSubmit={onSubmitHandler} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 relative overflow-hidden animate-slide-up">
                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                            <h2 className="text-xl font-bold text-gray-800 mb-6">{editingId ? "Edit Product" : "Add New Product"}</h2>
                            
                            <div className="space-y-5">
                                {}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Product Images</label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {Array(4).fill('').map((_, index) => (
                                            <label key={index} htmlFor={`image${index}`} className="cursor-pointer group relative aspect-square">
                                                <input onChange={(e) => {
                                                    const updatedFiles = [...files];
                                                    updatedFiles[index] = e.target.files[0];
                                                    setFiles(updatedFiles);
                                                }}
                                                    type="file" id={`image${index}`} hidden />
                                                <div className={`w-full h-full rounded-xl border-2 border-dashed flex items-center justify-center transition-all duration-300 overflow-hidden ${files[index] ? 'border-blue-500 bg-blue-50/50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}>
                                                    {files[index] ? (
                                                        <img className="w-full h-full object-cover" src={URL.createObjectURL(files[index])} alt="uploadArea" />
                                                    ) : (
                                                        <svg className="w-6 h-6 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                                                    )}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2" htmlFor="product-name">Product Name</label>
                                    <input onChange={(e) => setName(e.target.value)} value={name}
                                        id="product-name" type="text" placeholder="e.g. Organic Tomatoes" className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300" required />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2" htmlFor="product-description">Description</label>
                                    <textarea onChange={(e) => setDescription(e.target.value)} value={description}
                                        id="product-description" rows={3} className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 resize-none" placeholder="Describe the product details"></textarea>
                                </div>

                                {}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2" htmlFor="category">Category</label>
                                    <select onChange={(e) => setCategory(e.target.value)} value={category}
                                        id="category" className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239ca3af%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.7rem_auto] bg-no-repeat bg-[position:right_1rem_center]" required>
                                        <option value="">Select Category</option>
                                        {categories.map((item) => (
                                            <option key={item._id} value={item.name}>{item.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2" htmlFor="product-price">Regular Price</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <span className="text-gray-500 font-semibold">{currency}</span>
                                            </div>
                                            <input onChange={(e) => setPrice(e.target.value)} value={price}
                                                id="product-price" type="number" placeholder="0" className="w-full pl-8 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300" required />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2" htmlFor="offer-price">Offer Price</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <span className="text-gray-500 font-semibold">{currency}</span>
                                            </div>
                                            <input onChange={(e) => setOfferPrice(e.target.value)} value={offerPrice}
                                                id="offer-price" type="number" placeholder="0" className="w-full pl-8 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300" required />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 flex flex-col gap-3">
                                    <button className="w-full px-6 py-3.5 bg-blue-600 text-white font-bold rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 hover:bg-blue-700 active:scale-[0.98]">
                                        {editingId ? "Update Product" : "Add Product"}
                                    </button>
                                    {editingId && (
                                        <button type="button" onClick={() => {
                                            setEditingId(null);
                                            setName('');
                                            setDescription('');
                                            setCategory('');
                                            setPrice('');
                                            setOfferPrice('');
                                            setFiles([]);
                                        }} className="w-full px-6 py-3.5 bg-gray-100 text-gray-700 font-bold rounded-xl transition-all duration-300 hover:bg-gray-200 active:scale-[0.98]">
                                            Cancel Editing
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Product List */}
                    <div className="lg:col-span-7 xl:col-span-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                            <h2 className="text-xl font-bold text-gray-800 mb-6">Existing Products</h2>
                            
                            <div className="space-y-4">
                                {productList.length === 0 ? (
                                   <div className='bg-gray-50 rounded-2xl border border-gray-100 border-dashed py-16 text-center'>
                                       <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                                           <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                                       </div>
                                       <h3 className="text-lg font-bold text-gray-800">No products yet</h3>
                                       <p className='text-gray-500 mt-1'>Add your first product using the form.</p>
                                   </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {productList.map((product) => (
                                            <div key={product._id} className="flex gap-4 p-4 border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all duration-300 group bg-white">
                                                <div className="flex-shrink-0 relative overflow-hidden rounded-xl w-20 h-20 bg-gray-50">
                                                    {product.image?.[0] ? (
                                                        <img
                                                            src={product.image[0]}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-2xl">
                                                            {product.name?.charAt(0) || '?'}
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                <div className="flex-1 flex flex-col justify-between py-0.5">
                                                    <div>
                                                        <div className="flex justify-between items-start">
                                                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1 block">{product.category}</span>
                                                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => handleEdit(product)}
                                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors tooltip"
                                                                    title="Edit Product"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(product._id)}
                                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors tooltip"
                                                                    title="Delete Product"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <h3 className="font-bold text-gray-800 line-clamp-1 leading-tight">{product.name}</h3>
                                                    </div>
                                                    
                                                    <div className="flex items-center gap-2 mt-auto">
                                                        <span className="font-bold text-gray-900">{currency}{product.offerPrice}</span>
                                                        {product.price > product.offerPrice && (
                                                            <span className="text-xs text-gray-400 line-through">{currency}{product.price}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DealerAddProduct
