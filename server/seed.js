// Loads the demo data. Usage:
//   npm run seed              fills an empty database
//   npm run seed -- --reset   deletes ALL application data, then loads the demo data again
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { hashPassword } = require('./utils/users');
const Member = require('./models/Member');
const Trainer = require('./models/Trainer');
const WorkoutPlan = require('./models/WorkoutPlan');
const DietPlan = require('./models/DietPlan');
const Event = require('./models/Event');
const Coupon = require('./models/Coupon');
const Payment = require('./models/Payment');

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Gives each short demo id ('m1', 't1', ...) one ObjectId so records can refer to each other
const ids = {};
const id = (key) => (ids[key] ||= new mongoose.Types.ObjectId());

const seedTrainers = (trainerPassword) => [
    {
        _id: id('t1'), username: 'coach_alex', password: trainerPassword, email: 'alex@powerfit.com',
        fullName: 'Alex Johnson', age: 35, gender: 'male', phone: '1112223333',
        specialization: 'Strength Training', experience: 8, certification: 'NSCA-CSCS',
        feePerMonth: 3000, availability: 'Mon-Fri, 6AM-2PM', photo: null,
        rating: 4.8, reviews: [
            { memberId: id('m1'), rating: 5, comment: 'Great coach!', date: daysFromNow(-20) },
            { memberId: id('m3'), rating: 4.5, comment: 'Very motivating.', date: daysFromNow(-10) },
        ],
    },
    {
        _id: id('t2'), username: 'coach_emma', password: trainerPassword, email: 'emma@powerfit.com',
        fullName: 'Emma Wilson', age: 29, gender: 'female', phone: '4445556666',
        specialization: 'Yoga', experience: 5, certification: 'RYT-500',
        feePerMonth: 2500, availability: 'Mon-Sat, 7AM-12PM', photo: null,
        rating: 4.6, reviews: [
            { memberId: id('m2'), rating: 5, comment: 'So calming and helpful.', date: daysFromNow(-5) },
        ],
    },
    {
        _id: id('t3'), username: 'coach_david', password: trainerPassword, email: 'david@powerfit.com',
        fullName: 'David Brown', age: 40, gender: 'male', phone: '7778889999',
        specialization: 'Cardio', experience: 12, certification: 'ACE-CPT',
        feePerMonth: 3500, availability: 'Tue-Sun, 4PM-9PM', photo: null,
        rating: 4.3, reviews: [],
    },
    {
        _id: id('t4'), username: 'coach_priya', password: trainerPassword, email: 'priya@powerfit.com',
        fullName: 'Priya Sharma', age: 31, gender: 'female', phone: '9990001111',
        specialization: 'Weight Loss', experience: 6, certification: 'NASM-CPT',
        feePerMonth: 2800, availability: 'Mon-Fri, 5PM-9PM', photo: null,
        rating: 4.7, reviews: [
            { memberId: id('m4'), rating: 5, comment: 'Lost 8kg in 3 months!', date: daysFromNow(-30) },
        ],
    },
];

const activeMembership = (type) => ({
    type, startDate: daysFromNow(-10), endDate: daysFromNow(20), status: 'active',
});

const seedMembers = (memberPassword) => [
    {
        _id: id('m0'), username: 'testmember', password: memberPassword, email: 'test@example.com',
        phone: '1234567890', age: 25, gender: 'male', emergencyContact: '9876543210',
        healthConditions: 'None', membership: { status: 'inactive' },
        assignedTrainer: null,
    },
    {
        _id: id('m1'), username: 'john_doe', password: memberPassword, email: 'john@example.com',
        phone: '1234567890', age: 28, gender: 'male', emergencyContact: '9876500000',
        healthConditions: '', membership: activeMembership('Premium Plan'),
        assignedTrainer: id('t1'),
    },
    {
        _id: id('m2'), username: 'jane_smith', password: memberPassword, email: 'jane@example.com',
        phone: '9876543210', age: 24, gender: 'female', emergencyContact: '9876511111',
        healthConditions: '', membership: { status: 'inactive', type: null },
        assignedTrainer: id('t2'),
    },
    {
        _id: id('m3'), username: 'mike_johnson', password: memberPassword, email: 'mike@example.com',
        phone: '5551234567', age: 32, gender: 'male', emergencyContact: '9876522222',
        healthConditions: 'Mild asthma', membership: activeMembership('Basic Plan'),
        assignedTrainer: id('t1'),
    },
    {
        _id: id('m4'), username: 'sarah_williams', password: memberPassword, email: 'sarah@example.com',
        phone: '7778889999', age: 27, gender: 'female', emergencyContact: '9876533333',
        healthConditions: '', membership: activeMembership('Pro Plan'),
        assignedTrainer: id('t4'),
    },
];

const seedWorkoutPlans = () => [
    {
        _id: id('w1'), memberId: id('m1'), trainerId: id('t1'),
        weeklyPlan: DAYS.map((day, i) => ({
            day,
            exercises: i === 6 ? [] : [
                [
                    { name: 'Bench Press', sets: 4, reps: 8, duration: 15, notes: 'Warm up first' },
                    { name: 'Incline Dumbbell Press', sets: 3, reps: 10, duration: 10, notes: '' },
                ],
                [
                    { name: 'Squats', sets: 4, reps: 8, duration: 15, notes: 'Keep back straight' },
                    { name: 'Leg Press', sets: 3, reps: 12, duration: 10, notes: '' },
                ],
                [{ name: 'Treadmill Run', sets: 1, reps: 1, duration: 30, notes: 'Moderate pace' }],
                [
                    { name: 'Deadlift', sets: 4, reps: 6, duration: 15, notes: '' },
                    { name: 'Pull-ups', sets: 3, reps: 10, duration: 10, notes: '' },
                ],
                [
                    { name: 'Overhead Press', sets: 4, reps: 8, duration: 12, notes: '' },
                    { name: 'Bicep Curls', sets: 3, reps: 12, duration: 8, notes: '' },
                ],
                [{ name: 'Yoga Stretch', sets: 1, reps: 1, duration: 40, notes: 'Recovery' }],
            ][i],
        })),
    },
];

const seedDietPlans = () => [
    {
        _id: id('d1'), memberId: id('m1'), trainerId: id('t1'),
        weeklyPlan: DAYS.map((day) => ({
            day,
            meals: [
                { type: 'breakfast', foods: [
                    { name: 'Oats with banana', quantity: '1 bowl', calories: 350 },
                    { name: 'Boiled eggs', quantity: '3', calories: 210 },
                ] },
                { type: 'lunch', foods: [
                    { name: 'Grilled chicken', quantity: '200g', calories: 330 },
                    { name: 'Brown rice', quantity: '1 cup', calories: 215 },
                ] },
                { type: 'snack', foods: [{ name: 'Greek yogurt', quantity: '1 cup', calories: 150 }] },
                { type: 'dinner', foods: [
                    { name: 'Paneer / Tofu stir fry', quantity: '200g', calories: 300 },
                    { name: 'Mixed salad', quantity: '1 bowl', calories: 80 },
                ] },
            ],
        })),
    },
];

const seedEvents = () => [
    { _id: id('e1'), userId: id('m1'), title: 'Leg day with Alex', date: daysFromNow(1) },
    { _id: id('e2'), userId: id('m1'), title: 'Yoga class', date: daysFromNow(3) },
];

const seedCoupons = () => [
    { _id: id('c1'), code: 'SUMMER25', discount: 25, expiryDate: daysFromNow(90), isActive: true, createdAt: daysFromNow(-30) },
    { _id: id('c2'), code: 'WELCOME10', discount: 10, expiryDate: daysFromNow(365), isActive: true, createdAt: daysFromNow(-30) },
    { _id: id('c3'), code: 'FLASH50', discount: 50, expiryDate: daysFromNow(30), isActive: true, createdAt: daysFromNow(-2) },
];

const seed = async () => {
    const { DEMO_MEMBER_PASSWORD, DEMO_TRAINER_PASSWORD } = process.env;
    if (!DEMO_MEMBER_PASSWORD || !DEMO_TRAINER_PASSWORD) {
        throw new Error('Set DEMO_MEMBER_PASSWORD and DEMO_TRAINER_PASSWORD in server/.env first.');
    }

    const models = [Member, Trainer, WorkoutPlan, DietPlan, Event, Coupon, Payment];
    if (process.argv.includes('--reset')) {
        if (process.env.NODE_ENV === 'production') throw new Error('--reset is disabled in production.');
        await Promise.all(models.map((Model) => Model.deleteMany({})));
    } else {
        const counts = await Promise.all(models.map((Model) => Model.estimatedDocumentCount()));
        if (counts.some((count) => count > 0)) {
            console.log('Database already has data - nothing was changed. Use "npm run seed -- --reset" to start over.');
            return;
        }
    }

    const [memberPassword, trainerPassword] = await Promise.all([
        hashPassword(DEMO_MEMBER_PASSWORD),
        hashPassword(DEMO_TRAINER_PASSWORD),
    ]);
    await Trainer.insertMany(seedTrainers(trainerPassword));
    await Member.insertMany(seedMembers(memberPassword));
    await WorkoutPlan.insertMany(seedWorkoutPlans());
    await DietPlan.insertMany(seedDietPlans());
    await Event.insertMany(seedEvents());
    await Coupon.insertMany(seedCoupons());
    console.log('Demo data loaded.');
};

connectDB()
    .then(seed)
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
