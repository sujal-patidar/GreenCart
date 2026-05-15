import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import toast from 'react-hot-toast'

const InputField = ({ type, placeholder, name, value, handleChange, error }) => (
    <div className='w-full'>
        <input
            className={`w-full px-4 py-3 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 ${
                error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20'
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
                        error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20'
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
                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-600 transition-colors'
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

const AdminLogin = () => {
    const { isAdmin, setIsAdmin, navigate, axios, user, logoutUser } = useAppContext()

    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState({})
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })

    useEffect(() => {
        if (isAdmin) {
            navigate('/admin')
        }
    }, [isAdmin, navigate])

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const validateForm = () => {
        const newErrors = {}

        if (!validateEmail(formData.email)) {
            newErrors.email = 'Invalid email format'
        }

        if (!formData.password || formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validateForm()) {
            return
        }

        setLoading(true)
        try {
            if (user) {
                await logoutUser()
            }

            const { data } = await axios.post('/api/admin/login', {
                email: formData.email,
                password: formData.password
            })

            if (data.success) {
                toast.success('Logged in successfully')
                setIsAdmin(true)
                navigate('/admin')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    return !isAdmin && (
        <div className='min-h-screen flex bg-gray-50/50'>
            {}
            <div className='hidden lg:flex w-2/5 bg-gradient-to-br from-cyan-600 to-cyan-900 flex-col items-center justify-center px-8 py-12 relative overflow-hidden'>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-30"></div>
                
                <div className='w-full max-w-sm relative z-10'>
                    <div className='w-32 h-32 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center mb-10 mx-auto shadow-2xl'>
                        <div className="w-28 h-28 bg-white rounded-2xl flex items-center justify-center shadow-inner">
                            <img src={assets.logo} alt='GreenCart Logo' className='h-20 w-20 object-contain' />
                        </div>
                    </div>
                    <h1 className='text-white text-5xl font-bold text-center mb-4 tracking-tight'>GreenCart</h1>
                    <p className='text-cyan-100 text-center text-xl font-medium'>Admin Portal</p>
                    <p className='text-cyan-200/80 text-center text-sm mt-3 leading-relaxed'>Command center for managing the entire ecosystem.</p>
                </div>
            </div>

            {}
            <div className='w-full lg:w-3/5 flex items-center justify-center px-4 py-8 relative'>
                {}
                <div className="absolute top-8 left-0 right-0 flex justify-center lg:hidden">
                    <div className='w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center'>
                        <img src={assets.logo} alt='GreenCart Logo' className='h-10 w-10 object-contain' />
                    </div>
                </div>

                <div className='w-full max-w-md bg-white p-8 sm:p-10 rounded-[2rem] shadow-sm border border-gray-100 mt-12 lg:mt-0'>
                    {}
                    <div className='mb-10 text-center lg:text-left'>
                        <h1 className='text-3xl font-bold text-gray-800'>Admin Login</h1>
                        <p className='text-gray-500 text-sm mt-2'>Enter your master credentials to access the admin panel</p>
                    </div>

                    <form onSubmit={handleSubmit} className='space-y-5'>
                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Email Address</label>
                            <InputField
                                type='email'
                                placeholder='admin@greencart.com'
                                name='email'
                                value={formData.email}
                                handleChange={handleChange}
                                error={errors.email}
                            />
                        </div>

                        <div>
                            <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Password</label>
                            <PasswordInputField
                                placeholder='Enter master password'
                                name='password'
                                value={formData.password}
                                handleChange={handleChange}
                                error={errors.password}
                            />
                        </div>

                        <button
                            type='submit'
                            disabled={loading}
                            className='w-full mt-8 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-cyan-600/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
                        >
                            {loading ? 'Logging in...' : 'Log In'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default AdminLogin
