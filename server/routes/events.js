const express = require('express');
const Event = require('../models/Event');
const { allow } = require('../middleware/auth');
const { HttpError, wrap, requireId } = require('../utils/http');
const v = require('../utils/validate');

const router = express.Router();

router.get('/events', allow('member'), wrap(async (req, res) => {
    res.json(await Event.find({ userId: req.user.id }).lean());
}));

router.post('/events', allow('member'), wrap(async (req, res) => {
    const event = await Event.create({
        userId: req.user.id,
        title: v.text(req.body.title, 'Title', { required: true }),
        date: v.date(req.body.date, 'Date'),
    });
    res.status(201).json(event);
}));

router.put('/events/:id', allow('member'), wrap(async (req, res) => {
    const _id = requireId(req.params.id, 'Event not found');
    const event = await Event.findOneAndUpdate(
        { _id, userId: req.user.id },
        { title: v.text(req.body.title, 'Title'), date: v.date(req.body.date, 'Date') },
        { returnDocument: 'after' }
    ).lean();
    if (!event) throw new HttpError(404, 'Event not found');
    res.json(event);
}));

router.delete('/events/:id', allow('member'), wrap(async (req, res) => {
    const _id = requireId(req.params.id, 'Event not found');
    const event = await Event.findOneAndDelete({ _id, userId: req.user.id });
    if (!event) throw new HttpError(404, 'Event not found');
    res.json({ message: 'Event deleted' });
}));

module.exports = router;
