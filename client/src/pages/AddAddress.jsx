import { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

const InputField = ({ type, placeholder, name, handleChange, address, disabled = false, maxLength, minLength, pattern, title }) => (
    <input 
        className={`w-full px-4 py-3 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 ${
            disabled ? 'bg-gray-100 cursor-not-allowed text-gray-400 border-gray-200' : 'border-gray-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
        }`}
        type={type}
        placeholder={placeholder}
        onChange={handleChange}
        name={name}
        value={address[name]}
        disabled={disabled}
        maxLength={maxLength}
        minLength={minLength}
        pattern={pattern}
        title={title}
        required
    />
)

const AddAddress = () => {

    const {axios, user, navigate, fetchUserArea} = useAppContext();
    const location = useLocation();
    const from = location.state?.from || '/cart';
    const editAddress = location.state?.address;

    const [address, setAddress] = useState({
        firstName: '',
        lastName: '',
        email: '',
        street: '',
        city: 'Ahmedabad',
        state: 'Gujarat',
        zipcode: '',
        country: 'India',
        phone: '',
        area: 'Old Ahmedabad',
    })

    const handleChange = (e)=>{
        const { name, value } = e.target;

        setAddress((prevAddress)=>({
            ...prevAddress,
            [name]: value,
        }))
    }

    const onSubmitHandler = async (e)=>{
        e.preventDefault();
        try {
            let data;
            
            if (editAddress) {
                const response = await axios.put(`/api/address/update/${editAddress._id}`, {address});
                data = response.data;
            } else {
                const response = await axios.post('/api/address/add', {address});
                data = response.data;
            }

            if (data.success){
                toast.success(data.message)
                
                if (fetchUserArea) {
                    await fetchUserArea()
                }
                
                navigate(from)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(()=>{
        if(!user){
            navigate('/cart')
        } else if (editAddress) {
            setAddress({
                firstName: editAddress.firstName || '',
                lastName: editAddress.lastName || '',
                email: user.email,
                street: editAddress.street || '',
                city: 'Ahmedabad',
                state: 'Gujarat',
                zipcode: editAddress.zipcode || '',
                country: 'India',
                phone: editAddress.phone || '',
                area: editAddress.area || 'Old Ahmedabad',
            })
        } else {
            setAddress(prev => ({
                ...prev,
                email: user.email
            }))
        }
    },[user, editAddress])

  return (
    <div className='min-h-screen py-10 bg-gray-50/50 flex items-center'>
      <div className='max-w-6xl mx-auto px-4 sm:px-6 w-full'>
        <div className='bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row'>
            
            {}
            <div className='w-full md:w-1/2 p-8 sm:p-12'>
                <div className='mb-8'>
                    <button 
                        onClick={() => navigate(from)}
                        className='flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600 transition-colors font-medium mb-6'
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                        Back
                    </button>
                    <h1 className='text-3xl font-bold text-gray-800 tracking-tight'>
                        {editAddress ? 'Edit' : 'Add'} Shipping <span className='text-emerald-600'>Address</span>
                    </h1>
                    <p className='text-gray-500 text-sm mt-2'>Please enter your delivery details below.</p>
                </div>
                
                <form onSubmit={onSubmitHandler} className='space-y-5 text-sm'>
                    <div className='grid grid-cols-2 gap-5'>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>First Name</label>
                            <InputField handleChange={handleChange} address={address} name='firstName' type="text" placeholder="Sujal" />
                        </div>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Last Name</label>
                            <InputField handleChange={handleChange} address={address} name='lastName' type="text" placeholder="Patel" />
                        </div>
                    </div>

                    <div>
                        <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Email Address</label>
                        <InputField handleChange={handleChange} address={address} name='email' type="email" placeholder="Email address" disabled={true} />
                    </div>

                    <div>
                        <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Street Address</label>
                        <InputField handleChange={handleChange} address={address} name='street' type="text" placeholder="123 Main St, Apt 4B" />
                    </div>

                    <div className='grid grid-cols-2 gap-5'>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>City</label>
                            <InputField handleChange={handleChange} address={address} name='city' type="text" placeholder="Ahmedabad" disabled={true} />
                        </div>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>State</label>
                            <InputField handleChange={handleChange} address={address} name='state' type="text" placeholder="Gujarat" disabled={true} />
                        </div>
                    </div>

                    <div className='grid grid-cols-2 gap-5'>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Zip Code</label>
                            <InputField handleChange={handleChange} address={address} name='zipcode' type="text" placeholder="380001" maxLength={6} minLength={6} pattern="\d{6}" title="Zip code must be exactly 6 digits" />
                        </div>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Country</label>
                            <InputField handleChange={handleChange} address={address} name='country' type="text" placeholder="India" disabled={true} />
                        </div>
                    </div>

                    <div>
                        <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Phone Number</label>
                        <InputField handleChange={handleChange} address={address} name='phone' type="text" placeholder="9876543210" maxLength={10} minLength={10} pattern="\d{10}" title="Phone number must be exactly 10 digits" />
                    </div>

                    <div>
                        <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Service Area *</label>
                        <div className="relative">
                            <select 
                                name='area' 
                                value={address.area} 
                                onChange={handleChange}
                                className='w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 appearance-none'
                                required
                            >
                                <option value='Old Ahmedabad'>Old Ahmedabad</option>
                                <option value='New Ahmedabad'>New Ahmedabad</option>
                            </select>
                            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>

                    <button className='w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 active:scale-[0.98] uppercase tracking-wide'>
                        {editAddress ? 'Update Address' : 'Save Address'}
                    </button>
                </form>
            </div>

            {}
            <div className='hidden md:flex w-1/2 bg-gradient-to-br from-emerald-600 to-emerald-900 items-center justify-center relative overflow-hidden'>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-20"></div>
                
                <div className='p-12 relative z-10 w-full flex flex-col items-center justify-center h-full'>
                    <div className='bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl animate-fade-in text-center'>
                        <div className="bg-white p-6 rounded-2xl mb-6 shadow-inner mx-auto w-max">
                            <img className='w-48 h-auto object-contain' src={assets.add_address_iamge} alt="Add Address" />
                        </div>
                        <h3 className="text-white text-2xl font-bold mb-2">Fast & Secure Delivery</h3>
                        <p className="text-emerald-100 text-sm">Add your address to get farm-fresh produce delivered straight to your doorstep.</p>
                    </div>
                </div>
            </div>
            
        </div>
      </div>
    </div>
  )
}

export default AddAddress
