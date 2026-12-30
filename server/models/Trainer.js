const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String, default: '' },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
    phone: { type: String, default: '' },
    specialization: { type: String, default: '' },
    experience: { type: Number, required: true, min: 0 },
    certification: { type: String, default: '' },
    feePerMonth: { type: Number, required: true, min: 0 },
    availability: { type: String, default: '' },
    photo: { type: String, default: null }, // image data URL
    userType: { type: String, default: 'trainer', immutable: true },
    rating: { type: Number, default: 0 },
    reviews: [{
        _id: false,
        memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' },
        rating: Number,
        comment: String,
        date: { type: Date, default: Date.now },
    }],
});

module.exports = mongoose.model('Trainer', trainerSchema);
