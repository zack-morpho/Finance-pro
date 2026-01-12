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

    async getAllCategories(userId?: number): Promise<Category[]> {
        if (userId) {
            return databaseService.getAllAsync<Category>(
                'SELECT * FROM categories WHERE userId IS NULL OR userId = ? ORDER BY userId ASC, name ASC',
                [userId]
            );
        }
        return databaseService.getAllAsync<Category>('SELECT * FROM categories WHERE userId IS NULL ORDER BY name');
    }

    async createCategory(userId: number, name: string, icon: string, color: string): Promise<Category> {
        console.log(`[ExpenseService] Creating category: ${name} for user ${userId}`);
        const result = await databaseService.runAsync(
            'INSERT INTO categories (userId, name, icon, color) VALUES (?, ?, ?, ?)',
            [userId, name, icon, color]
        );
        console.log(`[ExpenseService] Category created with ID: ${result.lastInsertRowId}`);

        const category = await databaseService.getFirstAsync<Category>(
            'SELECT * FROM categories WHERE id = ?',
            [result.lastInsertRowId]
        );

        if (!category) throw new Error('Failed to create category');
        return category;
    }

    async updateCategory(categoryId: number, userId: number, name: string, icon: string, color: string): Promise<Category> {
        console.log(`[ExpenseService] Updating category ${categoryId}: ${name} for user ${userId}`);
        await databaseService.runAsync(
            'UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ? AND userId = ?',
            [name, icon, color, categoryId, userId]
        );

        const category = await databaseService.getFirstAsync<Category>(
            'SELECT * FROM categories WHERE id = ?',
            [categoryId]
        );

        if (!category) throw new Error('Category not found');
        return category;
    }

    async deleteCategory(categoryId: number, userId: number): Promise<void> {
        console.log(`[ExpenseService] Deleting category ${categoryId} for user ${userId}`);
        // Check if category is used in expenses or recurring expenses
        const expenseCount = await databaseService.getFirstAsync<{ count: number }>(
            'SELECT COUNT(*) as count FROM expenses WHERE categoryId = ?',
            [categoryId]
        );
        const recurringCount = await databaseService.getFirstAsync<{ count: number }>(
            'SELECT COUNT(*) as count FROM recurring_expenses WHERE categoryId = ?',
            [categoryId]
        );

        if ((expenseCount?.count || 0) > 0 || (recurringCount?.count || 0) > 0) {
            console.log(`[ExpenseService] Cannot delete category ${categoryId}: used by ${expenseCount?.count} expenses and ${recurringCount?.count} recurring`);
            throw new Error('Cannot delete category because it is used in some expenses');
        }

        await databaseService.runAsync(
            'DELETE FROM categories WHERE id = ? AND userId = ?',
            [categoryId, userId]
        );
        console.log(`[ExpenseService] Category ${categoryId} deleted`);
    }
}

export const expenseService = new ExpenseService();
