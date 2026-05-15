import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const Contact = () => {
  const { user } = useAppContext();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);

  // Pre-fill name and email for logged-in users
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        userId: user?._id || null
      };

      const response = await axios.post('/api/contact/submit', submitData);
      if (response.data.success) {
        toast.success(`Message sent successfully! Ticket ID: ${response.data.ticketId}`);
        
        setFormData(prev => ({
          ...prev,
          message: ''
        }));
      }
    } catch (error) {
      toast.error('There was an error submitting the form.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-16 bg-gray-50/50 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full px-4">
        
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/40 p-8 sm:p-12">
            <div className="text-center mb-10">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Get in Touch</h2>
                <p className="text-gray-500 mt-3 font-medium">Have a question or need help? Send us a message and we'll get back to you soon.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                <label htmlFor="name" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all font-medium text-gray-800"
                    disabled={loading}
                    placeholder="Enter your name"
                />
                </div>
                <div>
                <label htmlFor="email" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all font-medium text-gray-800"
                    disabled={loading}
                    placeholder="Enter your email"
                />
                </div>
                <div>
                <label htmlFor="message" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Message</label>
                <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-4 bg-gray-50/50 border-2 border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 resize-none transition-all font-medium text-gray-800"
                    rows={4}
                    disabled={loading}
                    placeholder="How can we help you?"
                />
                </div>
                <button 
                    type="submit" 
                    className="w-full bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wide text-sm shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 mt-4" 
                    disabled={loading}
                >
                {loading ? 'Sending...' : (
                    <>
                        Submit Message
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </>
                )}
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
