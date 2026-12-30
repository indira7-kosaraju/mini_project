const mongoose = require('mongoose');

// Simulated payments only - no payment gateway is involved
const paymentSchema = new mongoose.Schema({
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    planName: { type: String, required: true },
    originalPrice: { type: Number, required: true },
    couponCode: { type: String, default: null },
    discount: { type: Number, default: 0 }, // percentage
    amountPaid: { type: Number, required: true },
    status: { type: String, default: 'success' },
    paidAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Payment', paymentSchema);
