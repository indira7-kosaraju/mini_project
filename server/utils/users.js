const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const hashPassword = (password) => bcrypt.hash(password, 12);

const createToken = (id, userType) =>
    jwt.sign({ id, userType }, jwtSecret, { expiresIn: jwtExpiresIn });

const isTaken = (Model, { username, email }, ignoreId) => {
    const filter = { $or: [{ username }, { email }] };
    if (ignoreId) filter._id = { $ne: ignoreId };
    return Model.exists(filter);
};

module.exports = { hashPassword, createToken, isTaken };
