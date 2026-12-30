const mongoose = require('mongoose');

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Forwards errors from async route handlers to the error middleware
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

const requireId = (id, message) => {
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) throw new HttpError(404, message);
    return id;
};

module.exports = { HttpError, wrap, requireId };
