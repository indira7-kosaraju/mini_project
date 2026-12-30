const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { HttpError, wrap } = require('../utils/http');
const Admin = require('../models/Admin');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');

const MODELS = { admin: Admin, member: Member, trainer: Trainer };

// Verifies the JWT and that the account behind it still exists
const authenticate = wrap(async (req, res, next) => {
    const [scheme, token] = (req.get('Authorization') || '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Access denied. No token provided.');

    let decoded;
    try {
        decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    } catch (err) {
        throw new HttpError(401, 'Invalid token');
    }

    const Model = MODELS[decoded.userType];
    if (!Model || !(await Model.exists({ _id: decoded.id }))) throw new HttpError(401, 'Invalid token');

    req.user = { id: decoded.id, userType: decoded.userType };
    next();
});

const authorize = (...roles) => (req, res, next) =>
    roles.includes(req.user.userType)
        ? next()
        : next(new HttpError(403, 'Access denied. You do not have permission to access this resource.'));

// Usage: router.get('/path', allow('member'), handler)
const allow = (...roles) => [authenticate, authorize(...roles)];

module.exports = { allow };
