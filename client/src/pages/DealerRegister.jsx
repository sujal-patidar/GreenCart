import { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import toast from 'react-hot-toast'

const InputField = ({ type, placeholder, name, value, handleChange, error }) => (
    <div className='w-full'>
        <input
            className={`w-full px-4 py-3 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 ${
                error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }`}
            type={type}
            placeholder={placeholder}
            onChange={handleChange}
            name={name}
            value={value}
        />
        {error && <p className='text-red-500 text-xs mt-1.5 font-medium ml-1'>{error}</p>}
    </div>
)

const PasswordInputField = ({ placeholder, name, value, handleChange, error }) => {
    const [showPassword, setShowPassword] = useState(false)
    
    return (
        <div className='w-full'>
            <div className='relative group'>
                <input
                    className={`w-full px-4 py-3 pr-12 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 ${
                        error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    }`}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={placeholder}
                    onChange={handleChange}
                    name={name}
                    value={value}
                />
                <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors'
                >
                    {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    )}
                </button>
            </div>
            {error && <p className='text-red-500 text-xs mt-1.5 font-medium ml-1'>{error}</p>}
        </div>
    )
}

const DealerRegister = () => {
    const { axios, navigate } = useAppContext()

    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState({})
    const [categories, setCategories] = useState([])
    const [selectedCategories, setSelectedCategories] = useState([])

    const [formData, setFormData] = useState({
        companyName: '',
        companyAddress: '',
        gstNumber: '',
        companyEmail: '',
        companyPhone: '',
        serviceArea: 'Old Ahmedabad',
        email: '',
        password: '',
        confirmPassword: '',
    })

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await axios.get('/api/category/get')
                if (data.success) {
                    setCategories(data.categories)
                }
            } catch (error) {
            }
        }
        fetchCategories()
    }, [axios])

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const validateGST = (gst) => {
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
        return gstRegex.test(gst)
    }

    const validatePhone = (phone) => {
        const phoneRegex = /^[0-9]{10}$/
        return phoneRegex.test(phone)
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleCategoryToggle = (categoryName) => {
        setSelectedCategories(prev => {
            if (prev.includes(categoryName)) {
                return prev.filter(cat => cat !== categoryName)
            } else {
                return [...prev, categoryName]
            }
        })
        if (errors.interestedCategories) {
            setErrors(prev => ({ ...prev, interestedCategories: '' }))
        }
    }

    const validateStep1 = () => {
        const newErrors = {}

        if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
            newErrors.companyName = 'Company name must be at least 2 characters'
        }

        if (!formData.companyAddress.trim() || formData.companyAddress.trim().length < 5) {
            newErrors.companyAddress = 'Company address must be at least 5 characters'
        }

        if (!validateGST(formData.gstNumber)) {
            newErrors.gstNumber = 'Invalid GST number format'
        }

        if (!validateEmail(formData.companyEmail)) {
            newErrors.companyEmail = 'Invalid company email format'
        }

        if (!validatePhone(formData.companyPhone)) {
            newErrors.companyPhone = 'Phone number must be 10 digits'
        }

        if (selectedCategories.length === 0) {
            newErrors.interestedCategories = 'Select at least one category'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const validateStep2 = () => {
        const newErrors = {}

        if (!validateEmail(formData.email)) {
            newErrors.email = 'Invalid email format'
        }

        if (!formData.password || formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters'
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleStep1Submit = (e) => {
        e.preventDefault()
        if (validateStep1()) {
            setFormData(prev => ({ ...prev, email: prev.companyEmail }))
            setStep(2)
        }
    }

    const handleStep2Submit = async (e) => {
        e.preventDefault()
        if (!validateStep2()) {
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/dealer/register', {
                companyName: formData.companyName,
                companyAddress: formData.companyAddress,
                gstNumber: formData.gstNumber,
                companyEmail: formData.companyEmail,
                companyPhone: formData.companyPhone,
                serviceArea: formData.serviceArea,
                interestedCategories: selectedCategories,
                email: formData.email,
                password: formData.password
            })

            if (data.success) {
                toast.success(data.message)
                navigate('/dealer-login')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message || 'Registration failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen flex bg-gray-50/50'>
            {}
            <div className='hidden lg:flex w-2/5 bg-gradient-to-br from-blue-600 to-blue-900 flex-col items-center justify-center px-8 py-12 relative overflow-hidden'>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-30"></div>
                
                <div className='w-full max-w-sm relative z-10'>
                    <div className='w-32 h-32 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center mb-10 mx-auto shadow-2xl'>
                        <div className="w-28 h-28 bg-white rounded-2xl flex items-center justify-center shadow-inner">
                            <img src={assets.logo} alt='GreenCart Logo' className='h-20 w-20 object-contain' />
                        </div>
                    </div>
                    <h1 className='text-white text-5xl font-bold text-center mb-4 tracking-tight'>GreenCart</h1>
                    <p className='text-blue-100 text-center text-xl font-medium'>Become a Dealer</p>
                    <p className='text-blue-200/80 text-center text-sm mt-3 leading-relaxed'>Join our network of trusted dealers and grow your business with our platform.</p>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>

            {}
            <div className='w-full lg:w-3/5 flex items-center justify-center px-4 py-8 relative'>
                {}
                <div className="absolute top-8 left-0 right-0 flex justify-center lg:hidden">
                    <div className='w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center'>
                        <img src={assets.logo} alt='GreenCart Logo' className='h-10 w-10 object-contain' />
                    </div>
                </div>

                <div className='w-full max-w-2xl bg-white p-8 sm:p-10 rounded-[2rem] shadow-sm border border-gray-100 mt-12 lg:mt-0'>
                    {}
                    <div className='mb-10 text-center lg:text-left'>
                        <h1 className='text-3xl font-bold text-gray-800'>Dealer Registration</h1>
                        <p className='text-gray-500 text-sm mt-2'>Step {step} of 2: {step === 1 ? 'Business Information' : 'Account Credentials'}</p>
                    </div>

                    {step === 1 ? (
                        <form onSubmit={handleStep1Submit} className='space-y-6'>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Company Name</label>
                                    <InputField
                                        type='text'
                                        placeholder='Business Name'
                                        name='companyName'
                                        value={formData.companyName}
                                        handleChange={handleChange}
                                        error={errors.companyName}
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>GST Number</label>
                                    <InputField
                                        type='text'
                                        placeholder='GSTIN'
                                        name='gstNumber'
                                        value={formData.gstNumber}
                                        handleChange={handleChange}
                                        error={errors.gstNumber}
                                    />
                                </div>
                                <div className='md:col-span-2'>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Company Address</label>
                                    <textarea
                                        className={`w-full px-4 py-3 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 resize-none ${
                                            errors.companyAddress ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                                        }`}
                                        placeholder='Full business address'
                                        name='companyAddress'
                                        value={formData.companyAddress}
                                        onChange={handleChange}
                                        rows='3'
                                    />
                                    {errors.companyAddress && <p className='text-red-500 text-xs mt-1.5 font-medium ml-1'>{errors.companyAddress}</p>}
                                </div>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Company Email</label>
                                    <InputField
                                        type='email'
                                        placeholder='business@email.com'
                                        name='companyEmail'
                                        value={formData.companyEmail}
                                        handleChange={handleChange}
                                        error={errors.companyEmail}
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Company Phone</label>
                                    <InputField
                                        type='text'
                                        placeholder='10-digit number'
                                        name='companyPhone'
                                        value={formData.companyPhone}
                                        handleChange={handleChange}
                                        error={errors.companyPhone}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Interested Categories</label>
                                <div className='bg-gray-50/50 border border-gray-100 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-48 overflow-y-auto'>
                                    {categories.map((cat) => (
                                        <div 
                                            key={cat._id}
                                            onClick={() => handleCategoryToggle(cat.name)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all duration-300 border ${
                                                selectedCategories.includes(cat.name)
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/20'
                                                    : 'bg-white border-gray-100 text-gray-500 hover:border-blue-200 hover:text-blue-600'
                                            }`}
                                        >
                                            {cat.name}
                                        </div>
                                    ))}
                                </div>
                                {errors.interestedCategories && <p className='text-red-500 text-xs mt-1.5 font-medium ml-1'>{errors.interestedCategories}</p>}
                            </div>

                            <button
                                type='submit'
                                className='w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 active:scale-[0.98]'
                            >
                                Continue to Credentials
                            </button>

                            <p className='text-center text-sm text-gray-600'>
                                Already have an account?{' '}
                                <span 
                                    onClick={() => navigate('/dealer-login')} 
                                    className='text-blue-600 cursor-pointer font-bold hover:text-blue-700 transition-colors'
                                >
                                    Log in
                                </span>
                            </p>
                        </form>
                    ) : (
                        <form onSubmit={handleStep2Submit} className='space-y-6 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Login Email</label>
                                <InputField
                                    type='email'
                                    placeholder='personal@email.com'
                                    name='email'
                                    value={formData.email}
                                    handleChange={handleChange}
                                    error={errors.email}
                                />
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Password</label>
                                    <PasswordInputField
                                        placeholder='Create password'
                                        name='password'
                                        value={formData.password}
                                        handleChange={handleChange}
                                        error={errors.password}
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Confirm Password</label>
                                    <PasswordInputField
                                        placeholder='Re-enter password'
                                        name='confirmPassword'
                                        value={formData.confirmPassword}
                                        handleChange={handleChange}
                                        error={errors.confirmPassword}
                                    />
                                </div>
                            </div>

                            <div className='flex gap-4 pt-4'>
                                <button
                                    type='button'
                                    onClick={() => setStep(1)}
                                    className='flex-1 py-3.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors'
                                >
                                    Back
                                </button>
                                <button
                                    type='submit'
                                    disabled={loading}
                                    className='flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                                >
                                    {loading ? 'Submitting...' : 'Register Business'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DealerRegister
