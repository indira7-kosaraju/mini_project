const express = require('express');
const Coupon = require('../models/Coupon');
const DietPlan = require('../models/DietPlan');
const Event = require('../models/Event');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');
const WorkoutPlan = require('../models/WorkoutPlan');
const { allow } = require('../middleware/auth');
const { HttpError, wrap, requireId } = require('../utils/http');
const { isTaken } = require('../utils/users');
const v = require('../utils/validate');

const router = express.Router();
router.use(allow('admin'));

// ---------- Members ----------

router.get('/members', wrap(async (req, res) => {
    res.json(await Member.find().select('-password').lean());
}));

router.put('/members/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Member not found');
    const b = req.body;
    const updates = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        phone: v.text(b.phone, 'Phone number'),
        age: v.number(b.age, 'Age'),
        gender: v.gender(b.gender),
    };
    if (await isTaken(Member, updates, id)) throw new HttpError(409, 'Username or email already in use');

    const member = await Member.findByIdAndUpdate(id, updates, { returnDocument: 'after', runValidators: true })
        .select('-password').lean();
    if (!member) throw new HttpError(404, 'Member not found');
    res.json(member);
}));

router.delete('/members/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Member not found');
    if (!(await Member.findByIdAndDelete(id))) throw new HttpError(404, 'Member not found');
    await Promise.all([
        WorkoutPlan.deleteMany({ memberId: id }),
        DietPlan.deleteMany({ memberId: id }),
        Event.deleteMany({ userId: id }),
    ]);
    res.json({ message: 'Member deleted successfully' });
}));

// ---------- Trainers ----------

router.get('/trainers', wrap(async (req, res) => {
    res.json(await Trainer.find().select('-password -photo').lean());
}));

router.put('/trainers/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Trainer not found');
    const b = req.body;
    const updates = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        fullName: v.text(b.fullName, 'Full name'),
        phone: v.text(b.phone, 'Phone number'),
        specialization: v.text(b.specialization, 'Specialization'),
        experience: v.number(b.experience, 'Experience'),
        feePerMonth: v.number(b.feePerMonth, 'Monthly fee'),
    };
    if (await isTaken(Trainer, updates, id)) throw new HttpError(409, 'Username or email already in use');

    const trainer = await Trainer.findByIdAndUpdate(id, updates, { returnDocument: 'after', runValidators: true })
        .select('-password -photo').lean();
    if (!trainer) throw new HttpError(404, 'Trainer not found');
    res.json(trainer);
}));

router.delete('/trainers/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Trainer not found');
    if (!(await Trainer.findByIdAndDelete(id))) throw new HttpError(404, 'Trainer not found');
    await Member.updateMany({ assignedTrainer: id }, { assignedTrainer: null });
    res.json({ message: 'Trainer deleted successfully' });
}));

// ---------- Coupons ----------

const readCoupon = (b) => {
    const discount = v.number(b.discount, 'Discount', { required: true });
    if (discount < 1 || discount > 100) v.bad('Discount must be between 1 and 100');
    return {
        code: v.text(b.code, 'Coupon code', { required: true }).trim().toUpperCase(),
        discount,
        expiryDate: v.date(b.expiryDate, 'Expiry date'),
        isActive: b.isActive === true,
    };
};

router.get('/coupons', wrap(async (req, res) => {
    res.json(await Coupon.find().lean());
}));

// Duplicate codes are rejected by the unique index (see middleware/errors.js)
router.post('/coupons', wrap(async (req, res) => {
    res.status(201).json(await Coupon.create(readCoupon(req.body)));
}));

router.put('/coupons/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Coupon not found');
    const coupon = await Coupon.findByIdAndUpdate(id, readCoupon(req.body), { returnDocument: 'after', runValidators: true }).lean();
    if (!coupon) throw new HttpError(404, 'Coupon not found');
    res.json(coupon);
}));

router.delete('/coupons/:id', wrap(async (req, res) => {
    const id = requireId(req.params.id, 'Coupon not found');
    if (!(await Coupon.findByIdAndDelete(id))) throw new HttpError(404, 'Coupon not found');
    res.json({ message: 'Coupon deleted successfully' });
}));

module.exports = router;
