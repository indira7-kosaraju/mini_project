// Data layer: every function calls the Express REST API, which stores the data in MongoDB.
// localStorage only keeps the login session (token, user type and display names).
import maleImg from '../assets/male.png';
import femaleImg from '../assets/female.png';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// The largest photo (as a data URL) that is uploaded; same limit localStorage used to impose
const MAX_PHOTO_LENGTH = 5 * 1024 * 1024;

// ---------- Request helpers ----------

const USER_SESSION = ['token', 'username', 'userType', 'userId', 'trainerName'];
const ADMIN_SESSION = ['adminToken', 'adminEmail'];

export const clearUserSession = () => USER_SESSION.forEach((key) => localStorage.removeItem(key));
export const clearAdminSession = () => ADMIN_SESSION.forEach((key) => localStorage.removeItem(key));

const request = async (path, { method = 'GET', body, tokenKey } = {}) => {
    const token = tokenKey && localStorage.getItem(tokenKey);
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                ...(body && { 'Content-Type': 'application/json' }),
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: body && JSON.stringify(body),
        });
    } catch (error) {
        throw new Error('Unable to reach the server. Please try again.');
    }

    const data = await response.json().catch(() => null);
    if (response.ok) return data;

    // The session expired or the account was deleted: go back to the login page
    if (response.status === 401 && token) {
        const isAdmin = tokenKey === 'adminToken';
        if (isAdmin) clearAdminSession();
        else clearUserSession();
        window.location.replace(`${process.env.PUBLIC_URL}${isAdmin ? '/admin/login' : '/login'}`);
    }

    const error = new Error(data?.message || 'Something went wrong');
    error.status = response.status;
    throw error;
};

const asGuest = (path, options) => request(path, options);
const asUser = (path, options) => request(path, { ...options, tokenKey: 'token' });
const asAdmin = (path, options) => request(path, { ...options, tokenKey: 'adminToken' });

// ---------- Auth ----------

export const login = ({ username, password, role }) =>
    asGuest('/users/login', { method: 'POST', body: { username, password, role } });

export const adminLogin = ({ email, password }) =>
    asGuest('/admin/login', { method: 'POST', body: { email, password } });

export const signupMember = ({ confirmPassword, ...fields }) =>
    asGuest('/members/signup', { method: 'POST', body: fields });

export const signupTrainer = ({ confirmPassword, photo, ...fields }) =>
    asGuest('/trainers/signup', {
        method: 'POST',
        // A photo that is too large is left out and the default picture is shown instead
        body: { ...fields, photo: photo && photo.length <= MAX_PHOTO_LENGTH ? photo : null },
    });

// Reads an uploaded image file as a data URL so it can be sent to the API
export const fileToDataUrl = (file) =>
    new Promise((resolve) => {
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
    });

// ---------- Members ----------

export const getMemberProfile = () => asUser('/members/profile');

export const updateMemberProfile = async (updates) => {
    const member = await asUser('/members/profile', { method: 'PUT', body: updates });
    localStorage.setItem('username', member.username);
    return member;
};

// Simulated payment: stores the payment and activates the membership
export const activateMembership = (planName, couponCode) =>
    asUser('/payments', { method: 'POST', body: { planName, couponCode } });

export const selectTrainer = (trainerId) =>
    asUser('/members/select-trainer', { method: 'POST', body: { trainerId } });

// Returns { code, discount } for an active, unexpired coupon, or null
export const validateCoupon = async (code) => {
    try {
        return await asUser('/coupons/validate', { method: 'POST', body: { code } });
    } catch (error) {
        if (error.status === 404) return null;
        throw error;
    }
};

// ---------- Trainers ----------

export const getTrainers = async () => {
    const trainers = await asUser('/trainers');
    return trainers.map((trainer) => ({
        ...trainer,
        photo: trainer.photo || (trainer.gender === 'female' ? femaleImg : maleImg),
    }));
};

export const getTrainerProfile = () => asUser('/trainers/profile');

export const updateTrainerProfile = async (updates) => {
    const trainer = await asUser('/trainers/profile', { method: 'PUT', body: updates });
    localStorage.setItem('username', trainer.username);
    localStorage.setItem('trainerName', trainer.fullName);
    return trainer;
};

export const getTrainerMembers = () => asUser('/trainers/members');

// ---------- Workout & diet plans ----------

export const getWorkoutPlan = (memberId) => asUser(`/workout-plans/${memberId}`);

export const saveWorkoutPlan = (memberId, weeklyPlan) =>
    asUser(`/workout-plans/${memberId}`, { method: 'PUT', body: { weeklyPlan } });

export const getDietPlan = (memberId) => asUser(`/diet-plans/${memberId}`);

export const saveDietPlan = (memberId, weeklyPlan) =>
    asUser(`/diet-plans/${memberId}`, { method: 'PUT', body: { weeklyPlan } });

// ---------- Events (calendar) ----------

export const getEvents = () => asUser('/events');

export const createEvent = ({ title, date }) =>
    asUser('/events', { method: 'POST', body: { title, date } });

export const updateEvent = (eventId, { title, date }) =>
    asUser(`/events/${eventId}`, { method: 'PUT', body: { title, date } });

export const deleteEvent = (eventId) => asUser(`/events/${eventId}`, { method: 'DELETE' });

// ---------- Admin ----------

export const adminGetMembers = () => asAdmin('/admin/members');
export const adminGetTrainers = () => asAdmin('/admin/trainers');

export const adminUpdateMember = (id, updates) =>
    asAdmin(`/admin/members/${id}`, { method: 'PUT', body: updates });

export const adminUpdateTrainer = (id, updates) =>
    asAdmin(`/admin/trainers/${id}`, { method: 'PUT', body: updates });

export const adminDeleteMember = (id) => asAdmin(`/admin/members/${id}`, { method: 'DELETE' });
export const adminDeleteTrainer = (id) => asAdmin(`/admin/trainers/${id}`, { method: 'DELETE' });

// ---------- Coupons ----------

export const getCoupons = () => asAdmin('/admin/coupons');
export const createCoupon = (coupon) => asAdmin('/admin/coupons', { method: 'POST', body: coupon });

export const updateCoupon = (id, coupon) =>
    asAdmin(`/admin/coupons/${id}`, { method: 'PUT', body: coupon });

export const deleteCoupon = (id) => asAdmin(`/admin/coupons/${id}`, { method: 'DELETE' });
