import Address from "../models/Address.js"

export const addAddress = async (req, res) => {
    try {
        const { address } = req.body
        const userId = req.userId || req.body.userId
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'User not authenticated' })
        }
        
        const addressCount = await Address.countDocuments({ userId })
        if (addressCount >= 3) {
            return res.status(400).json({ success: false, message: 'You can only add up to 3 addresses' })
        }
        
        const isDefault = addressCount === 0
        
        await Address.create({ ...address, userId, isDefault })
        return res.status(201).json({ success: true, message: "Address added successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to add address' })
    }
}

export const getAddress = async (req, res) => {
    try {
        const userId = req.userId || req.body.userId
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'User not authenticated' })
        }
        
        const addresses = await Address.find({ userId })
        return res.status(200).json({ success: true, addresses })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch addresses' })
    }
}

export const deleteAddress = async (req, res) => {
    try {
        const { id } = req.params
        const userId = req.userId || req.body.userId
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'User not authenticated' })
        }
        
        const address = await Address.findOneAndDelete({ _id: id, userId })
        
        if (!address) {
            return res.status(404).json({ success: false, message: 'Address not found' })
        }
        
        return res.status(200).json({ success: true, message: "Address deleted successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete address' })
    }
}

export const updateAddress = async (req, res) => {
    try {
        const { id } = req.params
        const { address } = req.body
        const userId = req.userId || req.body.userId
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'User not authenticated' })
        }
        
        const updatedAddress = await Address.findOneAndUpdate(
            { _id: id, userId },
            { ...address, userId },
            { new: true }
        )
        
        if (!updatedAddress) {
            return res.status(404).json({ success: false, message: 'Address not found' })
        }
        
        return res.status(200).json({ success: true, message: "Address updated successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update address' })
    }
}

export const setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params
        const userId = req.userId || req.body.userId
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'User not authenticated' })
        }
        
        await Address.updateMany({ userId }, { isDefault: false })
        
        const updatedAddress = await Address.findOneAndUpdate(
            { _id: id, userId },
            { isDefault: true },
            { new: true }
        )
        
        if (!updatedAddress) {
            return res.status(404).json({ success: false, message: 'Address not found' })
        }
        
        return res.status(200).json({ success: true, message: "Default address updated successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update default address' })
    }
}
