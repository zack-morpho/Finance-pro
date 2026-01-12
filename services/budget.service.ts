import { Budget, BudgetInput, BudgetStatus } from '../types';
import { databaseService } from './database.service';
import { expenseService } from './expense.service';

class BudgetService {
    async setBudget(userId: number, input: BudgetInput): Promise<Budget> {
        await databaseService.runAsync(
            `INSERT INTO budgets (userId, categoryId, amount, month) 
             VALUES (?, ?, ?, ?) 
             ON CONFLICT(userId, categoryId, month) 
             DO UPDATE SET amount = EXCLUDED.amount`,
            [userId, input.categoryId, input.amount, input.month]
        );

        const budget = await databaseService.getFirstAsync<Budget>(
            'SELECT * FROM budgets WHERE userId = ? AND categoryId = ? AND month = ?',
            [userId, input.categoryId, input.month]
        );

        if (!budget) throw new Error('Failed to set budget');
        return budget;
    }

    async getBudgets(userId: number, month: string): Promise<Budget[]> {
        return databaseService.getAllAsync<Budget>(
            `SELECT b.*, c.name as categoryName 
             FROM budgets b 
             JOIN categories c ON b.categoryId = c.id 
             WHERE b.userId = ? AND b.month = ?`,
            [userId, month]
        );
    }

    async getBudgetsWithStatus(userId: number, month: string): Promise<BudgetStatus[]> {
        const budgets = await this.getBudgets(userId, month);
        const expensesByCategory = await expenseService.getExpensesByCategory(userId, month);

        return budgets.map(budget => {
            const expense = expensesByCategory.find(e => e.categoryId === budget.categoryId);
            const spent = expense ? expense.total : 0;
            return {
                ...budget,
                spent,
                percentage: budget.amount > 0 ? (spent / budget.amount) * 100 : 0
            };
        });
    }

    async deleteBudget(budgetId: number, userId: number): Promise<void> {
        await databaseService.runAsync(
            'DELETE FROM budgets WHERE id = ? AND userId = ?',
            [budgetId, userId]
        );
    }
}

export const budgetService = new BudgetService();
