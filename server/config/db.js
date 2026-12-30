const mongoose = require('mongoose');
const { mongoUri } = require('./env');

const connectDB = async () => {
    const conn = await mongoose.connect(mongoUri);
    // Build the unique indexes before accepting requests
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
};

module.exports = connectDB;
