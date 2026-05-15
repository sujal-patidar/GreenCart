import React, { useState, useEffect } from 'react'
import { assets } from '../../assets/assets';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const AddProduct = () => {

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

    // Fetch categories from the backend
    const fetchCategories = async () => {
        try {
            const { data } = await axios.get('/api/category/get');
            if (data.success) {
                setCategories(data.categories);
            }
        } catch (error) {
            toast.error('Error fetching categories');
        }
    };

    const fetchProducts = async () => {
        try {
            const { data } = await axios.get('/api/product/list');
            if (data.success) {
                setProductList(data.products);
            }
        } catch (error) {
            toast.error('Error fetching products');
        }
    };

    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, []);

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
            for (let i = 0; i < files.length; i++) {
                if(files[i]) formData.append('images', files[i]);
            }

            const { data } = editingId 
                ? await axios.put(`/api/product/update/${editingId}`, formData)
                : await axios.post('/api/product/add', formData)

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
                        const { data } = await axios.post('/api/product/delete', { id });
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
        <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll p-4 md:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {}
                <form onSubmit={onSubmitHandler} className="space-y-5 max-w-lg">
                    <h2 className="text-xl font-semibold mb-4 text-primary">{editingId ? "Edit Product" : "Add Product"}</h2>
                    {}
                    <div>
                        <p className="text-base font-medium">Product Image</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                            {Array(4).fill('').map((_, index) => (
                                <label key={index} htmlFor={`image${index}`}>
                                    <input onChange={(e) => {
                                        const updatedFiles = [...files];
                                        updatedFiles[index] = e.target.files[0];
                                        setFiles(updatedFiles);
                                    }}
                                        type="file" id={`image${index}`} hidden />
                                    <img className="max-w-24 cursor-pointer rounded border border-gray-300" src={files[index] ? URL.createObjectURL(files[index]) : assets.upload_area} alt="uploadArea" />
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Product Fields */}
                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-base font-medium" htmlFor="product-name">Product Name</label>
                        <input onChange={(e) => setName(e.target.value)} value={name}
                            id="product-name" type="text" placeholder="Type here" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-base font-medium" htmlFor="product-description">Product Description</label>
                        <textarea onChange={(e) => setDescription(e.target.value)} value={description}
                            id="product-description" rows={4} className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none" placeholder="Type here"></textarea>
                    </div>

                    {/* Dynamic Category Select */}
                    <div className="w-full flex flex-col gap-1">
                        <label className="text-base font-medium" htmlFor="category">Category</label>
                        <select onChange={(e) => setCategory(e.target.value)} value={category}
                            id="category" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required>
                            <option value="">Select Category</option>
                            {categories.map((item) => (
                                <option key={item._id} value={item.name}>{item.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-5 flex-wrap">
                        <div className="flex-1 flex flex-col gap-1 w-32">
                            <label className="text-base font-medium" htmlFor="product-price">Product Price</label>
                            <input onChange={(e) => setPrice(e.target.value)} value={price}
                                id="product-price" type="number" placeholder="0" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
                        </div>
                        <div className="flex-1 flex flex-col gap-1 w-32">
                            <label className="text-base font-medium" htmlFor="offer-price">Offer Price</label>
                            <input onChange={(e) => setOfferPrice(e.target.value)} value={offerPrice}
                                id="offer-price" type="number" placeholder="0" className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40" required />
                        </div>
                    </div>

                    <button className="px-8 py-2.5 bg-primary text-white font-medium rounded cursor-pointer w-full lg:w-max transition hover:bg-primary-dull">{editingId ? "UPDATE" : "ADD"}</button>
                    {editingId && (
                        <button type="button" onClick={() => {
                            setEditingId(null);
                            setName('');
                            setDescription('');
                            setCategory('');
                            setPrice('');
                            setOfferPrice('');
                            setFiles([]);
                        }} className="px-8 py-2.5 bg-gray-500 text-white font-medium rounded cursor-pointer w-full lg:w-max ml-0 lg:ml-2 transition hover:bg-gray-600">CANCEL</button>
                    )}
                </form>

                {}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold mb-4 text-primary">Product List</h2>
                    <div className="space-y-3 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                        {productList.length === 0 ? (
                           <p className="text-gray-500 text-center">No products found</p>
                        ) : productList.map((product) => (
                            <div key={product._id} className="flex justify-between items-center border-b pb-3 last:border-0 last:pb-0 transition hover:bg-gray-50">
                                <div className="flex items-center space-x-3">
                                    <img
                                        src={product.image[0]}
                                        alt={product.name}
                                        className="w-14 h-14 object-cover rounded border border-gray-300"
                                    />
                                    <div className="flex flex-col">
                                        <span className="font-medium text-gray-800 line-clamp-1">{product.name}</span>
                                        <span className="text-xs text-gray-500">{product.category}</span>
                                        <span className="text-sm font-semibold text-primary">{currency}{product.offerPrice}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(product)}
                                        className="px-3 py-1.5 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product._id)}
                                        className="px-3 py-1.5 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddProduct
