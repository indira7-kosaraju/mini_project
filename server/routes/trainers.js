const express = require('express');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');
const { allow } = require('../middleware/auth');
const { HttpError, wrap } = require('../utils/http');
const { isTaken } = require('../utils/users');
const v = require('../utils/validate');

const router = express.Router();

// Trainer directory shown to members (contact details are not needed there)
router.get('/trainers', allow('member'), wrap(async (req, res) => {
    const trainers = await Trainer.find()
        .select('fullName gender specialization experience feePerMonth photo rating reviews')
        .lean();
    res.json(trainers);
}));

router.get('/trainers/profile', allow('trainer'), wrap(async (req, res) => {
    const trainer = await Trainer.findById(req.user.id).select('-password -photo').lean();
    if (!trainer) throw new HttpError(404, 'Trainer not found');
    res.json(trainer);
}));

router.put('/trainers/profile', allow('trainer'), wrap(async (req, res) => {
    const b = req.body;
    const updates = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        fullName: v.text(b.fullName, 'Full name'),
        phone: v.text(b.phone, 'Phone number'),
        age: v.number(b.age, 'Age'),
        gender: v.gender(b.gender),
        specialization: v.text(b.specialization, 'Specialization'),
        experience: v.number(b.experience, 'Experience'),
        certification: v.text(b.certification, 'Certification'),
        feePerMonth: v.number(b.feePerMonth, 'Monthly fee'),
        availability: v.text(b.availability, 'Availability'),
    };
    if (await isTaken(Trainer, updates, req.user.id)) throw new HttpError(409, 'Username or email already in use');

    const trainer = await Trainer.findByIdAndUpdate(req.user.id, updates, { returnDocument: 'after', runValidators: true })
        .select('-password -photo').lean();
    if (!trainer) throw new HttpError(404, 'Trainer not found');
    res.json(trainer);
}));

router.get('/trainers/members', allow('trainer'), wrap(async (req, res) => {
    res.json(await Member.find({ assignedTrainer: req.user.id }).select('-password').lean());
}));

module.exports = router;
