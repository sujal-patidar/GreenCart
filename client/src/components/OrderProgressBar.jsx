const OrderProgressBar = ({ orderStatus }) => {
    const stages = [
        { key: 'placed', label: 'Order Placed', num: 1 },
        { key: 'processed', label: 'Processed by Dealer', num: 2 },
        { key: 'delivered', label: 'Delivered', num: 3 }
    ]

    const statusMap = { 'placed': 0, 'processed': 1, 'delivered': 2 }
    const currentStage = statusMap[orderStatus] || 0

    return (
        <div className='bg-white border border-gray-200 rounded-lg p-6 mb-6'>
            <h3 className='text-lg font-semibold text-gray-800 mb-8'>Order Status</h3>
            
            {}
            <div className='relative pb-8'>
                {}
                <div className='relative flex justify-between items-start px-0'>
                    {stages.map((stage, index) => (
                        <div key={stage.key} className='flex flex-col items-center' style={{ flex: index === 0 || index === stages.length - 1 ? '0 0 auto' : '1' }}>
                            {}
                            <div 
                                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 border-2 flex-shrink-0 relative z-20 ${
                                    statusMap[stage.key] <= currentStage
                                        ? 'bg-green-600 border-green-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-600'
                                }`}
                            >
                                {stage.num}
                            </div>
                            
                            {}
                            <p className={`text-sm font-semibold mt-4 text-center transition-colors duration-300 max-w-xs ${
                                statusMap[stage.key] <= currentStage ? 'text-green-600' : 'text-gray-500'
                            }`}>
                                {stage.label}
                            </p>
                        </div>
                    ))}
                </div>

                {}
                <div className='absolute top-6 left-0 right-0 flex justify-between px-6' style={{ zIndex: 0 }}>
                    {}
                    <div 
                        className={`h-1 transition-all duration-300 ${
                            currentStage >= 1 ? 'bg-green-600' : 'bg-gray-300'
                        }`}
                        style={{ width: 'calc(50% - 24px)', marginLeft: '24px' }}
                    ></div>
                    {}
                    <div 
                        className={`h-1 transition-all duration-300 ${
                            currentStage >= 2 ? 'bg-green-600' : 'bg-gray-300'
                        }`}
                        style={{ width: 'calc(50% - 24px)', marginRight: '24px' }}
                    ></div>
                </div>
            </div>
        </div>
    )
}

export default OrderProgressBar
