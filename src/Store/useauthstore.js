import { create } from 'zustand';
import { login as loginRequest, clearUserSession } from '../services/api';

export const useauthstore = create((set) => ({
    authuser: localStorage.getItem('username'),
    isLoggingIn: false,
    login: async (formData) => {
        set({ isLoggingIn: true });
        try {
            const data = await loginRequest(formData);

            localStorage.setItem('username', data.username);
            set({ authuser: data.username });

            return data;
        } catch (error) {
            console.error("Error:", error);
            throw error;
        } finally {
            set({ isLoggingIn: false });
        }
    },
    logout: () => {
        clearUserSession();
        set({ authuser: null });
    }
}));