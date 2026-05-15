import { useState, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const AllUsers = () => {
    const { axios } = useAppContext()
    const navigate = useNavigate()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [sortBy, setSortBy] = useState('newest')

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const { data } = await axios.get('/api/user/all-users')
            if (data.success) {
                setUsers(data.users)
            }
        } catch (error) {
            toast.error('Failed to fetch users')
        } finally {
            setLoading(false)
        }
    }

    const filteredUsers = users
        .filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.phone && user.phone.includes(searchTerm))
        )
        .sort((a, b) => {
            if (sortBy === 'newest') {
                return new Date(b.createdAt) - new Date(a.createdAt)
            } else if (sortBy === 'oldest') {
                return new Date(a.createdAt) - new Date(b.createdAt)
            } else if (sortBy === 'name') {
                return a.name.localeCompare(b.name)
            }
            return 0
        })

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    return (
        <div className='flex-1 h-[calc(100vh-65px)] overflow-y-auto p-4 md:p-8 animate-fade-in'>
            <div className='max-w-7xl mx-auto space-y-8'>
                {}
                <div>
                    <h2 className='text-2xl font-bold text-gray-800'>All Users</h2>
                    <p className='text-gray-500 mt-1'>Manage and view details for {users.length} registered users</p>
                </div>

                {}
                <div className='bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 justify-between items-center'>
                    <div className='w-full lg:w-96'>
                        <div className="relative">
                            <input
                                type='text'
                                placeholder='Search name, email, or phone...'
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className='w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300'
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>
                    </div>
                    
                    <div className="w-full lg:w-auto relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className='w-full lg:w-48 px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 appearance-none text-gray-700 font-medium'
                        >
                            <option value='newest'>Newest First</option>
                            <option value='oldest'>Oldest First</option>
                            <option value='name'>Name (A-Z)</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {}
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden'>
                    <div className='overflow-x-auto'>
                        <table className='w-full border-collapse'>
                            <thead>
                                <tr className='bg-gray-50/50 border-b border-gray-100'>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>User Info</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Contact</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Cart Items</th>
                                    <th className='px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider'>Joined</th>
                                    <th className='px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider'>Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan='5' className='px-6 py-12 text-center'>
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin mb-3"></div>
                                                <p className='text-gray-500 font-medium'>Loading users...</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan='5' className='px-6 py-16 text-center'>
                                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                            </div>
                                            <p className='text-gray-800 font-semibold text-lg'>No users found</p>
                                            <p className='text-gray-500 mt-1'>Try adjusting your search or filters.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map(user => (
                                        <tr key={user._id} className='hover:bg-cyan-50/30 transition-colors duration-200 group'>
                                            <td className='px-6 py-4'>
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-700 font-bold border border-gray-300 mr-4 flex-shrink-0">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className='text-sm font-bold text-gray-800'>{user.name}</p>
                                                        <p className='text-xs text-gray-500 mt-0.5'>ID: {user._id.slice(-6)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <p className='text-sm font-medium text-gray-700'>{user.email}</p>
                                                <p className='text-xs text-gray-500 mt-0.5'>{user.phone || 'No phone'}</p>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <span className='inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-100'>
                                                    {Object.keys(user.cartItems || {}).length} Items
                                                </span>
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-600 font-medium'>
                                                {formatDate(user.createdAt)}
                                            </td>
                                            <td className='px-6 py-4 text-right'>
                                                <button
                                                    onClick={() => navigate(`/admin/edit-user/${user._id}`)}
                                                    className='px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm shadow-cyan-600/20 rounded-lg text-sm font-semibold transition-all duration-200 opacity-100 md:opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5'
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                                    Edit User
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AllUsers
