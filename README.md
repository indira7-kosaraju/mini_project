# Fitness Club Management System (PowerFit)

A MERN application for a fitness club: members pick plans and trainers, view workout and diet plans, and keep a personal event calendar. Trainers manage plans for their clients, and admins manage users and coupons.

Payments are **simulated**. No real payment is processed.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Create React App), React Router 7, Tailwind CSS, Zustand, Framer Motion |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose |
| Security | JWT, bcrypt, role-based authorization, Helmet, CORS allow-list, login rate limiting |

## Features

- **Authentication**: registration and login for members and trainers, separate admin login.
- **Trainer selection**: browse, search and filter trainers.
- **Workout and diet plans**: trainers create and edit plans; members view them.
- **Event calendar**: members add, edit and delete events.
- **Membership plans**: simulated checkout with coupon codes.
- **Profile settings** for members and trainers.
- **Admin panel**: manage members, trainers and coupons.

## Project structure

```
src/                    React app
  services/api.js       all calls to the REST API
server/                 Express API
  server.js             entry point
  config/  models/  routes/  middleware/  utils/
  seed.js               demo data
docs/VERIFICATION.md    feature checklist and test results
```

## Installation

You need Node.js 20.19 or newer and MongoDB (running locally, or a MongoDB Atlas connection string).

```bash
npm install
npm --prefix server install
```

## Configuration

```bash
cp server/.env.example server/.env
cp .env.example .env
```

`server/.env`:

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Secret used to sign logins, at least 32 characters |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | yes | Admin account. Change them and restart the server to update it |
| `PORT` | no | API port (default `5001`, because macOS uses 5000) |
| `JWT_EXPIRES_IN` | no | How long a login lasts (default `7d`) |
| `CLIENT_ORIGIN` | no | Address of the React app (default `http://localhost:3000`) |
| `TRUST_PROXY` | no | Set to `1` when hosted behind a proxy such as Render |
| `DEMO_MEMBER_PASSWORD`, `DEMO_TRAINER_PASSWORD` | for seeding | Passwords given to the demo accounts |

`.env` holds one variable, `REACT_APP_API_URL`: the address of the API including `/api`.

Never commit the `.env` files. They are already in `.gitignore`.

## Run locally

1. Load the demo data (first time only):

   ```bash
   npm run seed
   ```

2. Start the API and the React app in two terminals:

   ```bash
   npm run server
   npm start
   ```

3. Open http://localhost:3000

`npm run seed` does nothing if the database already has data. To delete **all** application data and start again, run `npm run seed -- --reset`.

## Demo accounts

| Role | Login | Password |
|---|---|---|
| Member | `testmember`, `john_doe` (has a trainer and plans), `jane_smith`, `mike_johnson`, `sarah_williams` | `DEMO_MEMBER_PASSWORD` |
| Trainer | `coach_alex`, `coach_emma`, `coach_david`, `coach_priya` | `DEMO_TRAINER_PASSWORD` |
| Admin | `ADMIN_EMAIL` | `ADMIN_PASSWORD` |

Demo coupons: `SUMMER25`, `WELCOME10`, `FLASH50`.

## REST API

All paths start with `/api`. Protected routes need an `Authorization: Bearer <token>` header.

| Access | Endpoints |
|---|---|
| Public | `POST /users/login`, `POST /admin/login`, `POST /members/signup`, `POST /trainers/signup` |
| Member | `GET, PUT /members/profile`, `POST /members/select-trainer`, `GET /trainers`, `POST /coupons/validate`, `POST /payments`, `GET, POST /events`, `PUT, DELETE /events/:id` |
| Trainer | `GET, PUT /trainers/profile`, `GET /trainers/members` |
| Member (own plan) or their trainer | `GET /workout-plans/:memberId`, `GET /diet-plans/:memberId` |
| The member's trainer | `PUT /workout-plans/:memberId`, `PUT /diet-plans/:memberId` |
| Admin | `GET /admin/members`, `GET /admin/trainers`, `PUT, DELETE /admin/members/:id`, `PUT, DELETE /admin/trainers/:id`, `GET, POST /admin/coupons`, `PUT, DELETE /admin/coupons/:id` |

## Deployment

The live app uses three services:

| Part | Host | Settings |
|---|---|---|
| Database | MongoDB Atlas | Allow network access from Render |
| API (`server` folder) | Render web service | Root directory `server`, build `npm ci`, start `node server.js`, the `server/.env` variables above, and `CLIENT_ORIGIN` set to the frontend address |
| Frontend | Vercel | Framework preset Create React App, environment variable `REACT_APP_API_URL` set to the Render address plus `/api` |

`vercel.json` sends every page address to `index.html`, so links and page refreshes work. After changing `REACT_APP_API_URL`, redeploy the frontend, because React reads it only when it builds.

**GitHub Pages (optional):** `npm run deploy` builds the app for `https://indira7-kosaraju.github.io/mini_project`. Add that site's origin to `CLIENT_ORIGIN` on the API.

## Future enhancements

- Integration with a real payment gateway such as Razorpay or Stripe.
