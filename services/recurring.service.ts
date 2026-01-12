import { RecurringExpense, RecurringExpenseInput, Frequency, ExpenseInput } from '../types';
import { databaseService } from './database.service';
import { expenseService } from './expense.service';

class RecurringService {
    async createRecurringExpense(userId: number, input: RecurringExpenseInput): Promise<RecurringExpense> {
        const result = await databaseService.runAsync(
            'INSERT INTO recurring_expenses (userId, categoryId, amount, description, frequency, startDate) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, input.categoryId, input.amount, input.description, input.frequency, input.startDate]
        );

        const recurring = await databaseService.getFirstAsync<RecurringExpense>(
            'SELECT * FROM recurring_expenses WHERE id = ?',
            [result.lastInsertRowId]
        );

        if (!recurring) throw new Error('Failed to create recurring expense');
        return recurring;
    }

    async getRecurringExpenses(userId: number): Promise<RecurringExpense[]> {
        return databaseService.getAllAsync<RecurringExpense>(
            `SELECT r.*, c.name as categoryName 
             FROM recurring_expenses r 
             JOIN categories c ON r.categoryId = c.id 
             WHERE r.userId = ? 
             ORDER BY r.isActive DESC, r.createdAt DESC`,
            [userId]
        );
    }

    async updateRecurringExpense(id: number, input: RecurringExpenseInput): Promise<void> {
        await databaseService.runAsync(
            'UPDATE recurring_expenses SET categoryId = ?, amount = ?, description = ?, frequency = ?, startDate = ? WHERE id = ?',
            [input.categoryId, input.amount, input.description, input.frequency, input.startDate, id]
        );
    }

    async deleteRecurringExpense(id: number): Promise<void> {
        await databaseService.runAsync('DELETE FROM recurring_expenses WHERE id = ?', [id]);
    }

    async processRecurringExpenses(userId: number): Promise<number> {
        const recurringExpenses = await this.getRecurringExpenses(userId);
        const today = new Date();
        let generatedCount = 0;

        for (const item of recurringExpenses) {
            const startDate = new Date(item.startDate);
            const lastDate = item.lastGeneratedDate ? new Date(item.lastGeneratedDate) : new Date(startDate);

            // If it's the first time, check if we should generate for the start date
            let nextDate = new Date(lastDate);
            if (!item.lastGeneratedDate) {
                // If today is past or equal to start date, generate first one
                if (today >= startDate) {
                    await this.generateExpense(item, startDate);
                    generatedCount++;
                    nextDate = this.getNextDate(startDate, item.frequency);
                } else {
                    continue; // Future start date
                }
            } else {
                nextDate = this.getNextDate(lastDate, item.frequency);
            }

            // Generate subsequent expenses
            while (nextDate <= today) {
                await this.generateExpense(item, nextDate);
                generatedCount++;
                nextDate = this.getNextDate(nextDate, item.frequency);
            }

            // Update lastGeneratedDate if we generated anything
            if (generatedCount > 0) {
                const newLastDate = new Date(nextDate);
                // Go back one period to get the actual last generated date
                if (item.frequency === 'monthly') newLastDate.setMonth(newLastDate.getMonth() - 1);
                else if (item.frequency === 'weekly') newLastDate.setDate(newLastDate.getDate() - 7);
                else if (item.frequency === 'yearly') newLastDate.setFullYear(newLastDate.getFullYear() - 1);

                await databaseService.runAsync(
                    'UPDATE recurring_expenses SET lastGeneratedDate = ? WHERE id = ?',
                    [newLastDate.toISOString().split('T')[0], item.id]
                );
            }
        }

        return generatedCount;
    }

    private getNextDate(date: Date, frequency: Frequency): Date {
        const next = new Date(date);
        if (frequency === 'monthly') {
            next.setMonth(next.getMonth() + 1);
        } else if (frequency === 'weekly') {
            next.setDate(next.getDate() + 7);
        } else if (frequency === 'yearly') {
            next.setFullYear(next.getFullYear() + 1);
        }
        return next;
    }

    private async generateExpense(recurring: RecurringExpense, date: Date) {
        const expenseInput: ExpenseInput = {
            categoryId: recurring.categoryId,
            amount: recurring.amount,
            description: `${recurring.description} (Récurrent)`,
            date: date.toISOString().split('T')[0]
        };
        await expenseService.createExpense(recurring.userId, expenseInput);
    }

    async toggleRecurringExpense(id: number, isActive: boolean): Promise<void> {
        await databaseService.runAsync(
            'UPDATE recurring_expenses SET isActive = ? WHERE id = ?',
            [isActive ? 1 : 0, id]
        );
    }
}

export const recurringService = new RecurringService();
