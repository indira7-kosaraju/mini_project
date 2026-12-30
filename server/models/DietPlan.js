const mongoose = require('mongoose');

// Food fields are optional because the trainer form allows blank values
const dietPlanSchema = new mongoose.Schema({
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, unique: true },
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer', required: true },
    weeklyPlan: [{
        _id: false,
        day: { type: String, required: true },
        meals: [{
            _id: false,
            type: { type: String, required: true, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
            foods: [{
                _id: false,
                name: { type: String, default: '' },
                quantity: { type: String, default: '' },
                calories: { type: Number },
            }],
        }],
    }],
}, { timestamps: true });

module.exports = mongoose.model('DietPlan', dietPlanSchema);
