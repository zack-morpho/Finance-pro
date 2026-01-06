// User types
export interface User {
    id: number;
    username: string;
    email: string;
    password: string;
    fullName: string;
    createdAt: string;
}

export interface UserProfile {
    id: number;
    username: string;
    email: string;
    fullName: string;
}

// Salary types
export interface Salary {
    id: number;
    userId: number;
    month: string; // Format: YYYY-MM
    grossSalary: number;
    primes: number;
    deductions: number;
    netSalary: number;
    createdAt: string;
}

export interface SalaryInput {
    month: string;
    grossSalary: number;
    primes: number;
    deductions: number;
}

// Expense types
export interface Expense {
    id: number;
    userId: number;
    categoryId: number;
    categoryName?: string;
    amount: number;
    description: string;
    date: string; // Format: YYYY-MM-DD
    createdAt: string;
}

export interface ExpenseInput {
    categoryId: number;
    amount: number;
    description: string;
    date: string;
}

// Category types
export interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
}

// Report types
export interface MonthlySummary {
    month: string;
    totalSalary: number;
    totalExpenses: number;
    balance: number;
    expensesByCategory: CategoryExpense[];
}

export interface CategoryExpense {
    categoryId: number;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    total: number;
    count: number;
}

export interface AnnualSummary {
    year: number;
    totalSalary: number;
    totalExpenses: number;
    balance: number;
    monthlyData: MonthlySummary[];
}
