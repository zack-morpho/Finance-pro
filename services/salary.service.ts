import { Salary, SalaryInput } from '../types';
import { databaseService } from './database.service';

class SalaryService {
    async createOrUpdateSalary(userId: number, salaryInput: SalaryInput): Promise<Salary> {
        const netSalary = salaryInput.grossSalary + salaryInput.primes - salaryInput.deductions;

        // Check if salary for this month already exists
        const existing = await databaseService.getFirstAsync<Salary>(
            'SELECT * FROM salaries WHERE userId = ? AND month = ?',
            [userId, salaryInput.month]
        );

        if (existing) {
            // Update existing salary
            await databaseService.runAsync(
                'UPDATE salaries SET grossSalary = ?, primes = ?, deductions = ?, netSalary = ? WHERE id = ?',
                [salaryInput.grossSalary, salaryInput.primes, salaryInput.deductions, netSalary, existing.id]
            );

            return {
                ...existing,
                grossSalary: salaryInput.grossSalary,
                primes: salaryInput.primes,
                deductions: salaryInput.deductions,
                netSalary,
            };
        } else {
            // Create new salary
            const result = await databaseService.runAsync(
                'INSERT INTO salaries (userId, month, grossSalary, primes, deductions, netSalary) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, salaryInput.month, salaryInput.grossSalary, salaryInput.primes, salaryInput.deductions, netSalary]
            );

            const salary = await databaseService.getFirstAsync<Salary>(
                'SELECT * FROM salaries WHERE id = ?',
                [result.lastInsertRowId]
            );

            if (!salary) throw new Error('Failed to create salary');
            return salary;
        }
    }

    async getSalaryByMonth(userId: number, month: string): Promise<Salary | null> {
        return databaseService.getFirstAsync<Salary>(
            'SELECT * FROM salaries WHERE userId = ? AND month = ?',
            [userId, month]
        );
    }

    async getCurrentMonthSalary(userId: number): Promise<Salary | null> {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        return this.getSalaryByMonth(userId, currentMonth);
    }

    async getSalaryHistory(userId: number, limit: number = 12): Promise<Salary[]> {
        return databaseService.getAllAsync<Salary>(
            'SELECT * FROM salaries WHERE userId = ? ORDER BY month DESC LIMIT ?',
            [userId, limit]
        );
    }

    async deleteSalary(salaryId: number): Promise<void> {
        await databaseService.runAsync('DELETE FROM salaries WHERE id = ?', [salaryId]);
    }

    async getTotalSalaryForMonth(userId: number, month: string): Promise<number> {
        const salary = await this.getSalaryByMonth(userId, month);
        return salary ? salary.netSalary : 0;
    }

    async getTotalSalaryForYear(userId: number, year: number): Promise<number> {
        const result = await databaseService.getFirstAsync<{ total: number }>(
            'SELECT SUM(netSalary) as total FROM salaries WHERE userId = ? AND month LIKE ?',
            [userId, `${year}-%`]
        );
        return result?.total || 0;
    }
}

export const salaryService = new SalaryService();
