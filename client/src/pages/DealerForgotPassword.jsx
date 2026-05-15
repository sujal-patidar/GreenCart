import { useState } from 'react'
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

const DealerForgotPassword = () => {
    const { axios, navigate } = useAppContext()

    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState({})
    const [formData, setFormData] = useState({
        gstNumber: '',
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
        const newErrors = {}
        if (!formData.gstNumber || formData.gstNumber.trim().length === 0) newErrors.gstNumber = 'GST number is required'
        if (!validateEmail(formData.email)) newErrors.email = 'Invalid email format'
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/dealer/forgot-password', {
                gstNumber: formData.gstNumber.trim(),
                email: formData.email
            })
            if (data.success) {
                toast.success('GST verified! OTP sent to your email')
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
            const { data } = await axios.post('/api/dealer/verify-otp', {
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
        if (!formData.newPassword || formData.newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters'
        if (formData.newPassword !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/dealer/reset-password', {
                email: formData.email,
                otp: formData.otp,
                newPassword: formData.newPassword
            })
            if (data.success) {
                toast.success('Password reset successfully')
                navigate('/dealer-login')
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
            <div className='hidden lg:flex w-2/5 bg-gradient-to-br from-blue-600 to-blue-900 flex-col items-center justify-center px-8 py-12 relative overflow-hidden'>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-30"></div>
                
                <div className='w-full max-w-sm relative z-10 text-center'>
                    <div className='w-32 h-32 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center mb-10 mx-auto shadow-2xl'>
                        <div className="w-28 h-28 bg-white rounded-2xl flex items-center justify-center">
                            <img src={assets.logo} alt='GreenCart Logo' className='h-20 w-20 object-contain' />
                        </div>
                    </div>
                    <h1 className='text-white text-5xl font-bold mb-4 tracking-tight'>Reset Access</h1>
                    <p className='text-blue-100 text-xl font-medium'>Secure Account Recovery</p>
                    <p className='text-blue-200/80 text-sm mt-3 leading-relaxed'>Follow the steps to securely recover your dealer account access.</p>
                </div>
            </div>

            {}
            <div className='w-full lg:w-3/5 flex items-center justify-center px-4 py-8 relative'>
                <div className='w-full max-w-md bg-white p-8 sm:p-10 rounded-[2rem] shadow-sm border border-gray-100'>
                    {}
                    <div className='mb-10 text-center lg:text-left'>
                        <h1 className='text-3xl font-bold text-gray-800'>
                            {step === 1 ? 'Forgot Password' : step === 2 ? 'Verify OTP' : 'New Password'}
                        </h1>
                        <p className='text-gray-500 text-sm mt-2'>
                            {step === 1 ? 'Enter your GST number and email for verification' : 
                             step === 2 ? 'Enter the 6-digit code sent to your email' : 
                             'Create a secure new password for your account'}
                        </p>
                    </div>

                    {}
                    <div className='flex items-center justify-between mb-10 px-2'>
                        <div className='flex flex-col items-center'>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-300 ${step >= 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-gray-100 text-gray-400'}`}>1</div>
                            <span className={`text-[10px] mt-2 font-bold uppercase tracking-wider ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>Verify</span>
                        </div>
                        <div className={`flex-1 h-0.5 mx-4 mt-[-20px] transition-all duration-500 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-100'}`}></div>
                        <div className='flex flex-col items-center'>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-300 ${step >= 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-gray-100 text-gray-400'}`}>2</div>
                            <span className={`text-[10px] mt-2 font-bold uppercase tracking-wider ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>OTP</span>
                        </div>
                        <div className={`flex-1 h-0.5 mx-4 mt-[-20px] transition-all duration-500 ${step >= 3 ? 'bg-blue-600' : 'bg-gray-100'}`}></div>
                        <div className='flex flex-col items-center'>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-300 ${step >= 3 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-gray-100 text-gray-400'}`}>3</div>
                            <span className={`text-[10px] mt-2 font-bold uppercase tracking-wider ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>Reset</span>
                        </div>
                    </div>

                    {step === 1 && (
                        <form onSubmit={handleSendOTP} className='space-y-5'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>GST Number</label>
                                <InputField
                                    type='text'
                                    placeholder='Enter registered GST'
                                    name='gstNumber'
                                    value={formData.gstNumber}
                                    handleChange={handleChange}
                                    error={errors.gstNumber}
                                />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Email Address</label>
                                <InputField
                                    type='email'
                                    placeholder='dealer@example.com'
                                    name='email'
                                    value={formData.email}
                                    handleChange={handleChange}
                                    error={errors.email}
                                />
                            </div>
                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                            >
                                {loading ? 'Verifying...' : 'Verify & Send OTP'}
                            </button>
                            <button
                                type='button'
                                onClick={() => navigate('/dealer-login')}
                                className='w-full text-sm text-gray-500 font-bold hover:text-blue-600 transition-colors'
                            >
                                Back to Login
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerifyOTP} className='space-y-5 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Verification Code</label>
                                <InputField
                                    type='text'
                                    placeholder='6-digit OTP'
                                    name='otp'
                                    value={formData.otp}
                                    handleChange={handleChange}
                                    error={errors.otp}
                                />
                            </div>
                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                            >
                                {loading ? 'Verifying...' : 'Verify OTP'}
                            </button>
                            <button
                                type='button'
                                onClick={() => setStep(1)}
                                className='w-full text-sm text-gray-500 font-bold hover:text-blue-600 transition-colors'
                            >
                                Change GST/Email
                            </button>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handleResetPassword} className='space-y-5 animate-fade-in'>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>New Password</label>
                                <PasswordInputField
                                    placeholder='Create new password'
                                    name='newPassword'
                                    value={formData.newPassword}
                                    handleChange={handleChange}
                                    error={errors.newPassword}
                                />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 ml-1'>Confirm New Password</label>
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
                                className='w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-sm shadow-blue-600/20 transition-all duration-300 disabled:opacity-50 active:scale-[0.98]'
                            >
                                {loading ? 'Updating...' : 'Reset Password'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DealerForgotPassword
