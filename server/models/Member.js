const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: '' },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
    emergencyContact: { type: String, default: '' },
    healthConditions: { type: String, default: '' },
    userType: { type: String, default: 'member', immutable: true },
    membership: {
        type: { type: String },
        startDate: { type: Date },
        endDate: { type: Date },
        status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
    },
    assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer', default: null, index: true },
});

module.exports = mongoose.model('Member', memberSchema);
