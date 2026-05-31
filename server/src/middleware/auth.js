const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, error: 'Not authorized' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
        req.user = await User.findById(decoded.id);
        if (!req.user || !req.user.isActive) return res.status(401).json({ success: false, error: 'Account deactivated' });
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') return res.status(401).json({ success: false, error: 'Token expired', code: 'TOKEN_EXPIRED' });
        return res.status(401).json({ success: false, error: 'Not authorized' });
    }
};

const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, error: 'Not authorized for this action' });
    next();
};

module.exports = { protect, authorize };
