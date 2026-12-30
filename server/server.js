const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const env = require('./config/env');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const { hashPassword } = require('./utils/users');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

// Behind a hosting proxy the login limiter needs the real client address
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

app.use(helmet());
app.use(cors({ origin: env.clientOrigins }));

// Trainer signup carries the profile photo, so it needs a larger body limit
app.use('/api/trainers/signup', express.json({ limit: '6mb' }));
app.use(express.json({ limit: '1mb' }));

// Auth routes come first: /api/admin/login must stay outside the admin-only router
app.use('/api', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/members'));
app.use('/api', require('./routes/trainers'));
app.use('/api', require('./routes/plans'));
app.use('/api', require('./routes/events'));
app.use(notFound);
app.use(errorHandler);

// The single admin account comes from ADMIN_EMAIL / ADMIN_PASSWORD and is stored hashed.
// Changing either value and restarting the server updates it.
const syncAdmin = async () => {
    const admin = await Admin.findOne({ email: env.adminEmail });
    if (!admin || !(await bcrypt.compare(env.adminPassword, admin.password))) {
        await Admin.updateOne(
            { email: env.adminEmail },
            { password: await hashPassword(env.adminPassword) },
            { upsert: true }
        );
    }
    await Admin.deleteMany({ email: { $ne: env.adminEmail } });
};

const start = async () => {
    await connectDB();
    await syncAdmin();
    app.listen(env.port, () => console.log(`Server running on port ${env.port}`));
};

start().catch((error) => {
    console.error(`Server failed to start: ${error.message}`);
    process.exit(1);
});
