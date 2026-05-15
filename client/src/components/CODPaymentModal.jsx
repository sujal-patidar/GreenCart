import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';

const CODPaymentModal = ({ orderId, isOpen, onClose, onConfirm }) => {
    const { axios } = useAppContext();
    const [isLoading, setIsLoading] = useState(false);

    const handleConfirmPayment = async () => {
        try {
            setIsLoading(true);
            const dealerId = localStorage.getItem('dealerId');
            
            const { data } = await axios.post('/api/order/confirm-cod-payment', {
                orderId,
                dealerId
            });

            if (data.success) {
                toast.success('Payment confirmed! Bill sent to customer.');
                onConfirm();
                onClose();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error('Failed to confirm payment');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
            <div className='bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl'>
                <h2 className='text-xl font-bold text-gray-800 mb-4'>Confirm Payment Received</h2>
                
                <p className='text-gray-600 mb-6'>
                    Have you received the payment from the customer for this COD order?
                </p>

                <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6'>
                    <p className='text-sm text-blue-800'>
                        <strong>Note:</strong> Once confirmed, the invoice will be sent to the customer's email.
                    </p>
                </div>

                <div className='flex gap-3'>
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className='flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50'
                    >
                        No, Not Yet
                    </button>
                    <button
                        onClick={handleConfirmPayment}
                        disabled={isLoading}
                        className='flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50'
                    >
                        {isLoading ? 'Confirming...' : 'Yes, Received'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CODPaymentModal;
