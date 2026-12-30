const express = require('express');
const Coupon = require('../models/Coupon');
const Member = require('../models/Member');
const Payment = require('../models/Payment');
const Trainer = require('../models/Trainer');
const PLAN_PRICES = require('../config/plans');
const { allow } = require('../middleware/auth');
const { HttpError, wrap, requireId } = require('../utils/http');
const { isTaken } = require('../utils/users');
const v = require('../utils/validate');

const router = express.Router();
const MEMBERSHIP_DAYS = 30;

const findValidCoupon = (code) =>
    Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true, expiryDate: { $gt: new Date() } }).lean();

router.get('/members/profile', allow('member'), wrap(async (req, res) => {
    const member = await Member.findById(req.user.id)
        .select('-password')
        .populate('assignedTrainer', 'fullName specialization experience')
        .lean();
    if (!member) throw new HttpError(404, 'Member not found');
    res.json(member);
}));

router.put('/members/profile', allow('member'), wrap(async (req, res) => {
    const b = req.body;
    const updates = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        phone: v.text(b.phone, 'Phone number'),
        age: v.number(b.age, 'Age'),
        gender: v.gender(b.gender),
        emergencyContact: v.text(b.emergencyContact, 'Emergency contact'),
        healthConditions: v.text(b.healthConditions, 'Health conditions'),
    };
    if (await isTaken(Member, updates, req.user.id)) throw new HttpError(409, 'Username or email already in use');

    const member = await Member.findByIdAndUpdate(req.user.id, updates, { returnDocument: 'after', runValidators: true })
        .select('-password').lean();
    if (!member) throw new HttpError(404, 'Member not found');
    res.json(member);
}));

router.post('/members/select-trainer', allow('member'), wrap(async (req, res) => {
    const trainerId = requireId(req.body.trainerId, 'Trainer not found');
    if (!(await Trainer.exists({ _id: trainerId }))) throw new HttpError(404, 'Trainer not found');

    await Member.updateOne({ _id: req.user.id }, { assignedTrainer: trainerId });
    res.json({ message: 'Trainer assigned successfully' });
}));

router.post('/coupons/validate', allow('member'), wrap(async (req, res) => {
    const coupon = await findValidCoupon(v.text(req.body.code, 'Coupon code', { required: true }));
    if (!coupon) throw new HttpError(404, 'Invalid or expired coupon');
    res.json({ code: coupon.code, discount: coupon.discount });
}));

// Simulated payment: always succeeds, is recorded in MongoDB and activates the membership.
// The amount is calculated here so it never depends on what the browser sends.
router.post('/payments', allow('member'), wrap(async (req, res) => {
    const { planName, couponCode } = req.body;
    if (typeof planName !== 'string' || !Object.hasOwn(PLAN_PRICES, planName)) v.bad('Invalid plan');
    const originalPrice = PLAN_PRICES[planName];

    let coupon = null;
    if (couponCode) {
        coupon = await findValidCoupon(v.text(couponCode, 'Coupon code'));
        if (!coupon) v.bad('Invalid or expired coupon');
    }
    const discount = coupon ? coupon.discount : 0;

    await Payment.create({
        memberId: req.user.id,
        planName,
        originalPrice,
        couponCode: coupon ? coupon.code : null,
        discount,
        amountPaid: originalPrice - (originalPrice * discount) / 100,
    });

    const startDate = new Date();
    const membership = {
        type: planName,
        startDate,
        endDate: new Date(startDate.getTime() + MEMBERSHIP_DAYS * 24 * 60 * 60 * 1000),
        status: 'active',
    };
    await Member.updateOne({ _id: req.user.id }, { membership });
    res.status(201).json(membership);
}));

module.exports = router;
