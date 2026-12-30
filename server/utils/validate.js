const { HttpError } = require('./http');

const bad = (message) => { throw new HttpError(400, message); };

// Only plain strings are accepted, so query objects can never reach MongoDB
const text = (value, label, { required = false } = {}) => {
    if (value === undefined || value === null) value = '';
    if (typeof value !== 'string') bad(`${label} is invalid`);
    if (required && !value.trim()) bad(`${label} is required`);
    if (value.length > 2000) bad(`${label} is too long`);
    return value;
};

const email = (value) => {
    const result = text(value, 'Email', { required: true });
    if (!/^[^\s@]+@[^\s@]+$/.test(result)) bad('Email is invalid');
    return result;
};

const number = (value, label, { required = false } = {}) => {
    if (value === '' || value === undefined || value === null) {
        if (required) bad(`${label} is required`);
        return 0;
    }
    if (typeof value !== 'number' && typeof value !== 'string') bad(`${label} is invalid`);
    const result = Number(value);
    if (!Number.isFinite(result) || result < 0) bad(`${label} is invalid`);
    return result;
};

const gender = (value) => {
    if (!['male', 'female', 'other'].includes(value)) bad('Gender is invalid');
    return value;
};

// bcrypt only uses the first 72 bytes of a password
const password = (value) => {
    if (typeof value !== 'string' || !value) bad('Password is required');
    if (Buffer.byteLength(value) > 72) bad('Password is too long');
    return value;
};

const date = (value, label) => {
    const result = new Date(typeof value === 'string' ? value : NaN);
    if (Number.isNaN(result.getTime())) bad(`${label} is invalid`);
    return result;
};

module.exports = { bad, text, email, number, gender, password, date };
