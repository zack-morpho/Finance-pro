import { MonthlySummary, AnnualSummary, CategoryExpense } from '../types';
import { salaryService } from './salary.service';
import { expenseService } from './expense.service';
import { databaseService } from './database.service';

class ReportService {
    async getMonthlySummary(userId: number, month: string): Promise<MonthlySummary> {
        const totalSalary = await salaryService.getTotalSalaryForMonth(userId, month);
        const totalExpenses = await expenseService.getTotalExpensesForMonth(userId, month);
        const expensesByCategory = await this.getExpensesByCategoryWithDetails(userId, month);

        return {
            month,
            totalSalary,
            totalExpenses,
            balance: totalSalary - totalExpenses,
            expensesByCategory,
        };
    }

    async getCurrentMonthSummary(userId: number): Promise<MonthlySummary> {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        return this.getMonthlySummary(userId, currentMonth);
    }

    async getAnnualSummary(userId: number, year: number): Promise<AnnualSummary> {
        const totalSalary = await salaryService.getTotalSalaryForYear(userId, year);
        const totalExpenses = await expenseService.getTotalExpensesForYear(userId, year);

        // Get monthly data for the year
        const monthlyData: MonthlySummary[] = [];
        for (let month = 1; month <= 12; month++) {
            const monthStr = `${year}-${month.toString().padStart(2, '0')}`;
            const summary = await this.getMonthlySummary(userId, monthStr);
            monthlyData.push(summary);
        }

        return {
            year,
            totalSalary,
            totalExpenses,
            balance: totalSalary - totalExpenses,
            monthlyData,
        };
    }

    private async getExpensesByCategoryWithDetails(userId: number, month: string): Promise<CategoryExpense[]> {
        const expenses = await databaseService.getAllAsync<{
            categoryId: number;
            categoryName: string;
            categoryIcon: string;
            categoryColor: string;
            total: number;
            count: number;
        }>(
            `SELECT 
        c.id as categoryId, 
        c.name as categoryName, 
        c.icon as categoryIcon,
        c.color as categoryColor,
        SUM(e.amount) as total, 
        COUNT(e.id) as count 
       FROM expenses e 
       JOIN categories c ON e.categoryId = c.id 
       WHERE e.userId = ? AND strftime('%Y-%m', e.date) = ? 
       GROUP BY c.id, c.name, c.icon, c.color 
       ORDER BY total DESC`,
            [userId, month]
        );

        return expenses;
    }

    async getMonthlyHistory(userId: number, months: number = 6): Promise<MonthlySummary[]> {
        const summaries: MonthlySummary[] = [];
        const currentDate = new Date();

        for (let i = 0; i < months; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthStr = date.toISOString().slice(0, 7);
            const summary = await this.getMonthlySummary(userId, monthStr);
            summaries.push(summary);
        }

        return summaries;
    }
}

export const reportService = new ReportService();
