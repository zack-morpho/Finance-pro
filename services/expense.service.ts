import { Expense, ExpenseInput, Category } from '../types';
import { databaseService } from './database.service';

class ExpenseService {
    async createExpense(userId: number, expenseInput: ExpenseInput): Promise<Expense> {
        const result = await databaseService.runAsync(
            'INSERT INTO expenses (userId, categoryId, amount, description, date) VALUES (?, ?, ?, ?, ?)',
            [userId, expenseInput.categoryId, expenseInput.amount, expenseInput.description, expenseInput.date]
        );

        const expense = await databaseService.getFirstAsync<Expense>(
            `SELECT e.*, c.name as categoryName 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.id = ?`,
            [result.lastInsertRowId]
        );

        if (!expense) throw new Error('Failed to create expense');
        return expense;
    }

    async updateExpense(expenseId: number, expenseInput: ExpenseInput): Promise<Expense> {
        await databaseService.runAsync(
            'UPDATE expenses SET categoryId = ?, amount = ?, description = ?, date = ? WHERE id = ?',
            [expenseInput.categoryId, expenseInput.amount, expenseInput.description, expenseInput.date, expenseId]
        );

        const expense = await databaseService.getFirstAsync<Expense>(
            `SELECT e.*, c.name as categoryName 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.id = ?`,
            [expenseId]
        );

        if (!expense) throw new Error('Expense not found');
        return expense;
    }

    async deleteExpense(expenseId: number): Promise<void> {
        await databaseService.runAsync('DELETE FROM expenses WHERE id = ?', [expenseId]);
    }

    async getExpensesByMonth(userId: number, month: string): Promise<Expense[]> {
        return databaseService.getAllAsync<Expense>(
            `SELECT e.*, c.name as categoryName 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.userId = ? AND strftime('%Y-%m', e.date) = ? 
       ORDER BY e.date DESC`,
            [userId, month]
        );
    }

    async getRecentExpenses(userId: number, limit: number = 10): Promise<Expense[]> {
        return databaseService.getAllAsync<Expense>(
            `SELECT e.*, c.name as categoryName 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.userId = ? 
       ORDER BY e.date DESC, e.createdAt DESC 
       LIMIT ?`,
            [userId, limit]
        );
    }

    async getTotalExpensesForMonth(userId: number, month: string): Promise<number> {
        const result = await databaseService.getFirstAsync<{ total: number }>(
            'SELECT SUM(amount) as total FROM expenses WHERE userId = ? AND strftime(\'%Y-%m\', date) = ?',
            [userId, month]
        );
        return result?.total || 0;
    }

    async getTotalExpensesForYear(userId: number, year: number): Promise<number> {
        const result = await databaseService.getFirstAsync<{ total: number }>(
            'SELECT SUM(amount) as total FROM expenses WHERE userId = ? AND strftime(\'%Y\', date) = ?',
            [userId, year.toString()]
        );
        return result?.total || 0;
    }

    async getExpensesByCategory(userId: number, month: string): Promise<{ categoryId: number; categoryName: string; total: number; count: number }[]> {
        return databaseService.getAllAsync<{ categoryId: number; categoryName: string; total: number; count: number }>(
            `SELECT 
        c.id as categoryId, 
        c.name as categoryName, 
        SUM(e.amount) as total, 
        COUNT(e.id) as count 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.userId = ? AND strftime('%Y-%m', e.date) = ? 
       GROUP BY c.id, c.name 
       ORDER BY total DESC`,
            [userId, month]
        );
    }

    async getAllCategories(): Promise<Category[]> {
        return databaseService.getAllAsync<Category>('SELECT * FROM categories ORDER BY name');
    }
}

export const expenseService = new ExpenseService();
