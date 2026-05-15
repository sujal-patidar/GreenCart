import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const AddCategory = () => {
    const [categoryName, setCategoryName] = useState('');
    const [image, setImage] = useState(null);
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const { axios } = useAppContext();
    const fileInputRef = useRef();

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get('/api/category/get');
            if (data.success) {
                setCategories(data.categories);
            }
        } catch (error) {
            toast.error('Failed to load categories');
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', categoryName);
            if (image) formData.append('image', image);

            let res;
            if (editingId) {
                res = await axios.put(`/api/category/edit/${editingId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            } else {
                res = await axios.post('/api/category/add', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }

            toast.success(res.data.message);
            setCategoryName('');
            setImage(null);
            setEditingId(null);
            fileInputRef.current.value = ''; // Clear file input
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    const handleEdit = (cat) => {
        setCategoryName(cat.name);
        setEditingId(cat._id);
        setImage(null); // File input remains unset
        if (fileInputRef.current) fileInputRef.current.value = ''; // Reset file input
    };

    const handleDelete = async (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Are you sure you want to delete this category?</p>
              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    toast.dismiss(t.id);
                    try {
                        const { data } = await axios.delete(`/api/category/delete/${id}`);
                        if (data.success) {
                            toast.success(data.message);
                            fetchCategories();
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
        <div className="max-w-4xl space-y-8 animate-fade-in">
            {/* Header Section */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Category Management</h1>
                <p className="text-sm text-gray-500 mt-1">Add, edit, or remove product categories for your store.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="md:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-3">
                                {editingId ? "Edit Category" : "New Category"}
                            </h2>
                            
                            <div className="space-y-1.5">
                                <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    id="categoryName"
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-300 bg-gray-50/50"
                                    placeholder="e.g., Fresh Fruits"
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                                    Category Image
                                </label>
                                <input
                                    type="file"
                                    id="image"
                                    ref={fileInputRef}
                                    onChange={(e) => setImage(e.target.files[0])}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100 transition-all cursor-pointer border border-gray-300 rounded-xl"
                                    accept="image/*"
                                />
                            </div>

                            {editingId && (
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-4">
                                    <p className="text-xs text-gray-500 flex-shrink-0">Current:</p>
                                    {categories.find(cat => cat._id === editingId)?.imageUrl ? (
                                        <img
                                            src={categories.find(cat => cat._id === editingId).imageUrl}
                                            alt="Current Category"
                                            className="w-12 h-12 object-cover rounded-lg border border-gray-200 bg-white"
                                        />
                                    ) : (
                                        <span className="text-xs text-gray-400">No image</span>
                                    )}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                className="w-full py-2.5 bg-cyan-600 text-white font-medium rounded-xl hover:bg-cyan-700 transition-all duration-300 active:scale-95 shadow-sm shadow-cyan-600/20"
                            >
                                {editingId ? "Update Category" : "Add Category"}
                            </button>
                            
                            {editingId && (
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setEditingId(null);
                                        setCategoryName('');
                                        if (fileInputRef.current) fileInputRef.current.value = '';
                                    }}
                                    className="w-full py-2.5 bg-white text-gray-700 font-medium rounded-xl border border-gray-300 hover:bg-gray-50 transition-all duration-300 active:scale-95 mt-2"
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </form>
                    </div>
                </div>

                {}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-800">Existing Categories</h2>
                            <span className="bg-cyan-100 text-cyan-800 text-xs font-bold px-2.5 py-1 rounded-full">{categories.length} Total</span>
                        </div>
                        
                        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                            {categories.length === 0 ? (
                                <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                                    <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                                    <p>No categories found.</p>
                                    <p className="text-sm mt-1">Add your first category using the form.</p>
                                </div>
                            ) : (
                                categories.map((cat) => (
                                    <div key={cat._id} className="p-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50/80 transition-colors group">
                                        <div className="flex items-center space-x-4">
                                            {cat.imageUrl ? (
                                                <img
                                                    src={cat.imageUrl}
                                                    alt={cat.name}
                                                    className="w-16 h-16 object-cover rounded-xl border border-gray-200 bg-white shadow-sm"
                                                />
                                            ) : (
                                                <div className="w-16 h-16 rounded-xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-400 text-xs">
                                                    No Img
                                                </div>
                                            )}
                                            <div>
                                                <span className="font-semibold text-gray-800 text-base">{cat.name}</span>
                                                <p className="text-xs text-gray-500 mt-0.5">ID: {cat._id.slice(-6)}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 w-full sm:w-auto">
                                            <button
                                                onClick={() => handleEdit(cat)}
                                                className="flex-1 sm:flex-none px-4 py-2 text-sm font-medium bg-white text-cyan-600 border border-cyan-200 rounded-lg hover:bg-cyan-50 hover:border-cyan-300 transition-all duration-200"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(cat._id)}
                                                className="flex-1 sm:flex-none px-4 py-2 text-sm font-medium bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all duration-200 opacity-100 sm:opacity-0 group-hover:opacity-100"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddCategory;
