const notFound = (req, res) => res.status(404).json({ message: 'Not found' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    if (err.code === 11000) {
        const message = err.keyPattern?.code ? 'Coupon code already exists' : 'Username or email already in use';
        return res.status(409).json({ message });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid data' });
    }
    if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });

    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
};

module.exports = { notFound, errorHandler };
