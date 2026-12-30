const express = require('express');
const DietPlan = require('../models/DietPlan');
const Member = require('../models/Member');
const WorkoutPlan = require('../models/WorkoutPlan');
const { allow } = require('../middleware/auth');
const { HttpError, wrap, requireId } = require('../utils/http');
const v = require('../utils/validate');

const router = express.Router();
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Members can only open their own plans; trainers only those of members assigned to them
const checkAccess = async (req) => {
    const memberId = requireId(req.params.memberId, 'Member not found');
    const allowed = req.user.userType === 'member'
        ? memberId === req.user.id
        : await Member.exists({ _id: memberId, assignedTrainer: req.user.id });
    if (!allowed) throw new HttpError(403, 'Access denied. You do not have permission to access this resource.');
    return memberId;
};

const checkWeeklyPlan = (weeklyPlan, itemsKey) => {
    const valid = Array.isArray(weeklyPlan)
        && weeklyPlan.length === DAYS.length
        && weeklyPlan.every((d, i) => d && d.day === DAYS[i] && Array.isArray(d[itemsKey]));
    if (!valid) v.bad('Invalid weekly plan');
    return weeklyPlan;
};

// Workout and diet plans work the same way: one plan per member, created or updated by the trainer
const addPlanRoutes = (path, Model, itemsKey) => {
    router.get(`${path}/:memberId`, allow('member', 'trainer'), wrap(async (req, res) => {
        const memberId = await checkAccess(req);
        res.json(await Model.findOne({ memberId }).lean()); // null when there is no plan yet
    }));

    router.put(`${path}/:memberId`, allow('trainer'), wrap(async (req, res) => {
        const memberId = await checkAccess(req);
        const weeklyPlan = checkWeeklyPlan(req.body.weeklyPlan, itemsKey);
        const plan = await Model.findOneAndUpdate(
            { memberId },
            { weeklyPlan, trainerId: req.user.id },
            { returnDocument: 'after', upsert: true, runValidators: true }
        ).lean();
        res.json(plan);
    }));
};

addPlanRoutes('/workout-plans', WorkoutPlan, 'exercises');
addPlanRoutes('/diet-plans', DietPlan, 'meals');

module.exports = router;
