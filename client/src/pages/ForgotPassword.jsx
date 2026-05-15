import { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import toast from 'react-hot-toast'

const InputField = ({ type, placeholder, name, value, handleChange, error }) => (
    <div className='w-full'>
        <input
            className={`w-full px-4 py-3 bg-gray-50/50 border rounded-xl outline-none text-sm text-gray-700 transition-all duration-300 ${
                error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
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
                        error ? 'border-red-500 focus:border-red-500 bg-red-50' : 'border-gray-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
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
                    className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors'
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

const ForgotPassword = () => {
    const { axios, navigate } = useAppContext()

    const [step, setStep] = useState(1) 
    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState({})
    const [formData, setFormData] = useState({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: '',
    })

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleSendOTP = async (e) => {
        e.preventDefault()
        
        if (!validateEmail(formData.email)) {
            setErrors({ email: 'Invalid email format' })
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/user/forgot-password', {
                email: formData.email
            })

            if (data.success) {
                toast.success('OTP sent to your email')
                setStep(2)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message || 'Failed to send OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyOTP = async (e) => {
        e.preventDefault()
        
        if (!formData.otp || formData.otp.length !== 6) {
            setErrors({ otp: 'OTP must be 6 digits' })
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/user/verify-otp', {
                email: formData.email,
                otp: formData.otp
            })

            if (data.success) {
                toast.success('OTP verified successfully')
                setStep(3)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message || 'Invalid OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleResetPassword = async (e) => {
        e.preventDefault()
        
        const newErrors = {}
        
        if (!formData.newPassword || formData.newPassword.length < 6) {
            newErrors.newPassword = 'Password must be at least 6 characters'
        }
        
        if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match'
        }
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/user/reset-password', {
                email: formData.email,
                otp: formData.otp,
                newPassword: formData.newPassword
            })

            if (data.success) {
                toast.success('Password reset successfully')
                navigate('/login')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message || 'Failed to reset password')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-screen flex bg-gray-50/50'>
            {}
            <div className='hidden lg:flex w-2/5 bg-gradient-to-br from-emerald-600 to-emerald-900 flex-col items-center justify-center px-8 py-12 relative overflow-hidden'>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-30"></div>

                <div className='w-full max-w-sm relative z-10'>
                    <div className='w-32 h-32 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center mb-10 mx-auto shadow-2xl'>
                        <div className="w-28 h-28 bg-white rounded-2xl flex items-center justify-center shadow-inner">
                            <img src={assets.logo} alt='GreenCart Logo' className='h-20 w-20 object-contain' />
                        </div>
                    </div>
                    <h1 className='text-white text-5xl font-bold text-center mb-4 tracking-tight'>GreenCart</h1>
                    <p className='text-emerald-100 text-center text-xl font-medium'>Reset Your Password</p>
                    <p className='text-emerald-200/80 text-center text-sm mt-3 leading-relaxed'>We'll help you get back to your account quickly and securely.</p>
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

                <div className='w-full max-w-md bg-white p-8 sm:p-10 rounded-[2rem] shadow-sm border border-gray-100 mt-12 lg:mt-0'>
                    {}
                    <div className='mb-10 text-center lg:text-left'>
                        <h1 className='text-3xl font-bold text-gray-800'>Forgot Password</h1>
                        <p className='text-gray-500 text-sm mt-2'>
                            {step === 1 && 'Enter your email to receive OTP'}
                            {step === 2 && 'Enter the OTP sent to your email'}
                            {step === 3 && 'Create your new password'}
                        </p>
                    </div>

                    {}
                    <div className='flex items-center justify-center mb-10'>
                        <div className='flex items-center gap-2'>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm transition-colors duration-300 ${step >= 1 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>1</div>
                            <div className={`w-16 h-1 rounded-full transition-colors duration-300 ${step >= 2 ? 'bg-emerald-600' : 'bg-gray-100'}`}></div>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm transition-colors duration-300 ${step >= 2 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>2</div>
                            <div className={`w-16 h-1 rounded-full transition-colors duration-300 ${step >= 3 ? 'bg-emerald-600' : 'bg-gray-100'}`}></div>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm transition-colors duration-300 ${step >= 3 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>3</div>
                        </div>
                    </div>

                    {}
                    {step === 1 && (
                        <form onSubmit={handleSendOTP} className='space-y-5 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Email Address</label>
                                <InputField
                                    type='email'
                                    placeholder='your@email.com'
                                    name='email'
                                    value={formData.email}
                                    handleChange={handleChange}
                                    error={errors.email}
                                />
                            </div>

                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Sending OTP...</span>
                                    </div>
                                ) : 'Send OTP'}
                            </button>

                             <div className="relative flex py-5 items-center">
                                <div className="flex-grow border-t border-gray-100"></div>
                                <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">or</span>
                                <div className="flex-grow border-t border-gray-100"></div>
                            </div>

                            <p className='text-center text-sm text-gray-600'>
                                Remember your password?{' '}
                                <span 
                                    onClick={() => navigate('/login')} 
                                    className='text-emerald-600 cursor-pointer font-bold hover:text-emerald-700 transition-colors'
                                >
                                    Log in
                                </span>
                            </p>
                        </form>
                    )}

                    {}
                    {step === 2 && (
                        <form onSubmit={handleVerifyOTP} className='space-y-5 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Enter OTP</label>
                                <InputField
                                    type='text'
                                    placeholder='Enter 6-digit OTP'
                                    name='otp'
                                    value={formData.otp}
                                    handleChange={handleChange}
                                    error={errors.otp}
                                />
                                <p className='text-xs text-gray-500 mt-2 ml-1 flex items-center gap-1.5'>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Check your email for the verification code
                                </p>
                            </div>

                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Verifying...</span>
                                    </div>
                                ) : 'Verify OTP'}
                            </button>

                            <button
                                type='button'
                                onClick={() => setStep(1)}
                                className='w-full py-3.5 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 font-bold rounded-xl transition-colors'
                            >
                                Back to Email
                            </button>
                        </form>
                    )}

                    {}
                    {step === 3 && (
                        <form onSubmit={handleResetPassword} className='space-y-5 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>New Password</label>
                                <PasswordInputField
                                    placeholder='Enter new password'
                                    name='newPassword'
                                    value={formData.newPassword}
                                    handleChange={handleChange}
                                    error={errors.newPassword}
                                />
                            </div>

                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Confirm Password</label>
                                <PasswordInputField
                                    placeholder='Re-enter new password'
                                    name='confirmPassword'
                                    value={formData.confirmPassword}
                                    handleChange={handleChange}
                                    error={errors.confirmPassword}
                                />
                            </div>

                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Resetting...</span>
                                    </div>
                                ) : 'Reset Password'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
