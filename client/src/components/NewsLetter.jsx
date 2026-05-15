import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

axios.defaults.withCredentials = true
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL

const NewsLetter = () => {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (!email) {
            toast.error('Please enter your email')
            return
        }

        setLoading(true)
        try {
            const { data } = await axios.post('/api/newsletter/subscribe', { email })
            
            if (data.success) {
                toast.success('Subscribed successfully! Check your email for exclusive offers.')
                setEmail('')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Subscription failed')
        } finally {
            setLoading(false)
        }
    }
    
    return (
        <div className="flex flex-col items-center justify-center text-center space-y-4 mt-24 pb-16 px-4">
            <h1 className="md:text-4xl text-3xl font-bold text-gray-800 tracking-tight">Never Miss a Deal!</h1>
            <p className="md:text-lg text-gray-500 pb-8 font-medium max-w-xl">
                Subscribe to get the latest offers, new arrivals, and exclusive discounts directly to your inbox.
            </p>
            <form onSubmit={handleSubmit} className="flex items-center w-full max-w-2xl h-14 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/20 transition-all">
                <div className="pl-4 pr-2 text-gray-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <input
                    className="flex-1 h-full outline-none px-2 text-gray-700 font-medium bg-transparent"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    className="md:px-12 px-6 h-full text-white bg-emerald-600 hover:bg-emerald-700 transition-all font-bold uppercase tracking-wide text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Subscribing...' : 'Subscribe'}
                </button>
            </form>
        </div>
    )
}

export default NewsLetter