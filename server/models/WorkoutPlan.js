const mongoose = require('mongoose');

// Exercise fields are optional because the trainer form allows blank values
const workoutPlanSchema = new mongoose.Schema({
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, unique: true },
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer', required: true },
    weeklyPlan: [{
        _id: false,
        day: { type: String, required: true },
        exercises: [{
            _id: false,
            name: { type: String, default: '' },
            sets: { type: Number },
            reps: { type: Number },
            duration: { type: Number }, // in minutes
            notes: { type: String, default: '' },
        }],
    }],
}, { timestamps: true });

module.exports = mongoose.model('WorkoutPlan', workoutPlanSchema);
