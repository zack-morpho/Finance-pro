import { SavingsGoal, SavingsGoalInput } from '../types';
import { databaseService } from './database.service';

class SavingsService {
    async createGoal(userId: number, input: SavingsGoalInput): Promise<SavingsGoal> {
        const result = await databaseService.runAsync(
            'INSERT INTO savings_goals (userId, name, targetAmount, currentAmount, deadline) VALUES (?, ?, ?, ?, ?)',
            [userId, input.name, input.targetAmount, input.currentAmount, input.deadline]
        );

        const goal = await databaseService.getFirstAsync<SavingsGoal>(
            'SELECT * FROM savings_goals WHERE id = ?',
            [result.lastInsertRowId]
        );

        if (!goal) throw new Error('Failed to create savings goal');
        return goal;
    }

    async getGoals(userId: number): Promise<SavingsGoal[]> {
        return databaseService.getAllAsync<SavingsGoal>(
            'SELECT * FROM savings_goals WHERE userId = ? ORDER BY createdAt DESC',
            [userId]
        );
    }

    async updateGoal(goalId: number, userId: number, input: SavingsGoalInput): Promise<SavingsGoal> {
        await databaseService.runAsync(
            'UPDATE savings_goals SET name = ?, targetAmount = ?, currentAmount = ?, deadline = ? WHERE id = ? AND userId = ?',
            [input.name, input.targetAmount, input.currentAmount, input.deadline, goalId, userId]
        );

        const goal = await databaseService.getFirstAsync<SavingsGoal>(
            'SELECT * FROM savings_goals WHERE id = ?',
            [goalId]
        );

        if (!goal) throw new Error('Savings goal not found');
        return goal;
    }

    async deleteGoal(goalId: number, userId: number): Promise<void> {
        await databaseService.runAsync(
            'DELETE FROM savings_goals WHERE id = ? AND userId = ?',
            [goalId, userId]
        );
    }

    async addToGoal(goalId: number, userId: number, amount: number): Promise<void> {
        await databaseService.runAsync(
            'UPDATE savings_goals SET currentAmount = currentAmount + ? WHERE id = ? AND userId = ?',
            [amount, goalId, userId]
        );
    }
}

export const savingsService = new SavingsService();
