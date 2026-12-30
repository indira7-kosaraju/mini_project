const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    title: { type: String, default: '' },
    date: { type: Date, required: true },
});

module.exports = mongoose.model('Event', eventSchema);
