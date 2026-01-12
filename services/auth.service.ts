import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserProfile } from '../types';
import { databaseService } from './database.service';

const AUTH_TOKEN_KEY = '@auth_token';
const USER_ID_KEY = '@user_id';

class AuthService {
    // Simple hash function (in production, use bcrypt or similar)
    private hashPassword(password: string): string {
        // This is a simple hash for demonstration
        // In production, use a proper hashing library
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    async register(username: string, email: string, password: string, fullName: string): Promise<UserProfile> {
        try {
            const hashedPassword = this.hashPassword(password);

            const result = await databaseService.runAsync(
                'INSERT INTO users (username, email, password, fullName) VALUES (?, ?, ?, ?)',
                [username, email, hashedPassword, fullName]
            );

            const user = await databaseService.getFirstAsync<User>(
                'SELECT id, username, email, fullName, hasCompletedOnboarding FROM users WHERE id = ?',
                [result.lastInsertRowId]
            );

            if (!user) throw new Error('Failed to create user');

            // Store auth token
            await this.setAuthToken(user.id.toString());

            return {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                hasCompletedOnboarding: user.hasCompletedOnboarding,
            };
        } catch (error) {
            console.error('Registration error:', error);
            throw new Error('Username or email already exists');
        }
    }

    async login(username: string, password: string): Promise<UserProfile> {
        try {
            const hashedPassword = this.hashPassword(password);

            const user = await databaseService.getFirstAsync<User>(
                'SELECT id, username, email, fullName, hasCompletedOnboarding FROM users WHERE username = ? AND password = ?',
                [username, hashedPassword]
            );

            if (!user) {
                throw new Error('Invalid username or password');
            }

            // Store auth token
            await this.setAuthToken(user.id.toString());

            return {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                hasCompletedOnboarding: user.hasCompletedOnboarding,
            };
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async logout(): Promise<void> {
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, USER_ID_KEY]);
    }

    async isAuthenticated(): Promise<boolean> {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        return token !== null;
    }

    async getCurrentUserId(): Promise<number | null> {
        const userId = await AsyncStorage.getItem(USER_ID_KEY);
        return userId ? parseInt(userId, 10) : null;
    }

    async getCurrentUser(): Promise<UserProfile | null> {
        const userId = await this.getCurrentUserId();
        if (!userId) return null;

        const user = await databaseService.getFirstAsync<User>(
            'SELECT id, username, email, fullName, hasCompletedOnboarding FROM users WHERE id = ?',
            [userId]
        );

        if (!user) return null;

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            hasCompletedOnboarding: user.hasCompletedOnboarding,
        };
    }

    async updateProfile(userId: number, fullName: string, email: string): Promise<UserProfile> {
        await databaseService.runAsync(
            'UPDATE users SET fullName = ?, email = ? WHERE id = ?',
            [fullName, email, userId]
        );

        const user = await databaseService.getFirstAsync<User>(
            'SELECT id, username, email, fullName, hasCompletedOnboarding FROM users WHERE id = ?',
            [userId]
        );

        if (!user) throw new Error('User not found');

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            hasCompletedOnboarding: user.hasCompletedOnboarding,
        };
    }

    async updatePassword(userId: number, newPassword: string): Promise<void> {
        const hashedPassword = this.hashPassword(newPassword);
        await databaseService.runAsync(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, userId]
        );
    }

    async deleteAccount(userId: number): Promise<void> {
        // Delete all related data first
        await databaseService.runAsync('DELETE FROM expenses WHERE userId = ?', [userId]);
        await databaseService.runAsync('DELETE FROM salaries WHERE userId = ?', [userId]);
        await databaseService.runAsync('DELETE FROM budgets WHERE userId = ?', [userId]);
        await databaseService.runAsync('DELETE FROM recurring_expenses WHERE userId = ?', [userId]);
        await databaseService.runAsync('DELETE FROM savings_goals WHERE userId = ?', [userId]);
        await databaseService.runAsync('DELETE FROM categories WHERE userId = ?', [userId]);

        // Finally delete the user
        await databaseService.runAsync('DELETE FROM users WHERE id = ?', [userId]);

        await this.logout();
    }

    async completeOnboarding(userId: number): Promise<void> {
        await databaseService.runAsync(
            'UPDATE users SET hasCompletedOnboarding = 1 WHERE id = ?',
            [userId]
        );
    }

    private async setAuthToken(userId: string): Promise<void> {
        await AsyncStorage.multiSet([
            [AUTH_TOKEN_KEY, `token_${userId}_${Date.now()}`],
            [USER_ID_KEY, userId],
        ]);
    }
}

export const authService = new AuthService();
