import jwt from 'jsonwebtoken';

const authAdmin = async (req, res, next) => {
    const { adminToken } = req.cookies;

    if (!adminToken) {
        return res.status(401).json({ success: false, message: 'Not Authorized' });
    }

    try {
        const tokenDecode = jwt.verify(adminToken, process.env.JWT_SECRET)
        if (tokenDecode.role === 'admin' || tokenDecode.email === process.env.ADMIN_EMAIL) {
            next();
        } else {
            return res.status(401).json({ success: false, message: 'Not Authorized' });
        }
    } catch (error) {
        res.status(401).json({ success: false, message: 'Session expired' });
    }
}

export default authAdmin;
