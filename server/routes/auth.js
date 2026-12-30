const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const Admin = require('../models/Admin');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');
const { HttpError, wrap } = require('../utils/http');
const { createToken, hashPassword, isTaken } = require('../utils/users');
const v = require('../utils/validate');

const router = express.Router();

// Slows down password guessing; successful logins are not counted
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Please try again later.' },
});

// Compared against when the account does not exist, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 12);

const checkPassword = async (account, password, message) => {
    const valid = await bcrypt.compare(password, account ? account.password : DUMMY_HASH);
    if (!account || !valid) throw new HttpError(401, message);
};

router.post('/users/login', loginLimiter, wrap(async (req, res) => {
    const username = v.text(req.body.username, 'Username', { required: true });
    const password = v.password(req.body.password);
    const Model = req.body.role === 'trainer' ? Trainer : Member;

    const user = await Model.findOne({ username }).select('username email password fullName userType').lean();
    await checkPassword(user, password, 'Invalid credentials');

    res.json({
        _id: user._id,
        username: user.username,
        userType: user.userType,
        email: user.email,
        fullName: user.fullName,
        token: createToken(user._id, user.userType),
    });
}));

router.post('/admin/login', loginLimiter, wrap(async (req, res) => {
    const email = v.email(req.body.email);
    const password = v.password(req.body.password);

    const admin = await Admin.findOne({ email }).lean();
    await checkPassword(admin, password, 'Invalid admin credentials');

    res.json({ email: admin.email, token: createToken(admin._id, 'admin') });
}));

router.post('/members/signup', wrap(async (req, res) => {
    const b = req.body;
    const data = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        phone: v.text(b.phone, 'Phone number', { required: true }),
        age: v.number(b.age, 'Age', { required: true }),
        gender: v.gender(b.gender),
        emergencyContact: v.text(b.emergencyContact, 'Emergency contact', { required: true }),
        healthConditions: v.text(b.healthConditions, 'Health conditions'),
    };
    const password = v.password(b.password);

    if (await isTaken(Member, data)) throw new HttpError(409, 'User already exists');
    const member = await Member.create({ ...data, password: await hashPassword(password) });

    res.status(201).json({
        user: { _id: member._id, username: member.username, email: member.email, userType: 'member' },
        token: createToken(member._id, 'member'),
    });
}));

const readPhoto = (photo) => {
    if (!photo) return null;
    if (typeof photo !== 'string' || !/^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(photo)) {
        v.bad('Photo is invalid');
    }
    return photo;
};

router.post('/trainers/signup', wrap(async (req, res) => {
    const b = req.body;
    const data = {
        username: v.text(b.username, 'Username', { required: true }),
        email: v.email(b.email),
        fullName: v.text(b.fullName, 'Full name', { required: true }),
        age: v.number(b.age, 'Age', { required: true }),
        gender: v.gender(b.gender),
        phone: v.text(b.phone, 'Phone number', { required: true }),
        specialization: v.text(b.specialization, 'Specialization', { required: true }),
        experience: v.number(b.experience, 'Experience', { required: true }),
        certification: v.text(b.certification, 'Certification', { required: true }),
        feePerMonth: v.number(b.feePerMonth, 'Monthly fee', { required: true }),
        availability: v.text(b.availability, 'Availability', { required: true }),
        photo: readPhoto(b.photo),
    };
    const password = v.password(b.password);

    if (await isTaken(Trainer, data)) throw new HttpError(409, 'Trainer already exists');
    const trainer = await Trainer.create({ ...data, password: await hashPassword(password) });

    res.status(201).json({
        user: {
            _id: trainer._id, username: trainer.username, email: trainer.email,
            userType: 'trainer', fullName: trainer.fullName,
        },
        token: createToken(trainer._id, 'trainer'),
    });
}));

module.exports = router;
