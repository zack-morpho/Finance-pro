// User types
export interface User {
    id: number;
    username: string;
    email: string;
    password: string;
    fullName: string;
    hasCompletedOnboarding: number;
    createdAt: string;
}

export interface UserProfile {
    id: number;
    username: string;
    email: string;
    fullName: string;
    hasCompletedOnboarding: number;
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
    userId?: number;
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

// Recurring Expense types
export type Frequency = 'monthly' | 'weekly' | 'yearly';

export interface RecurringExpense {
    id: number;
    userId: number;
    categoryId: number;
    categoryName?: string;
    amount: number;
    description: string;
    frequency: Frequency;
    startDate: string;
    lastGeneratedDate?: string;
    isActive: boolean;
    createdAt: string;
}

export interface RecurringExpenseInput {
    categoryId: number;
    amount: number;
    description: string;
    frequency: Frequency;
    startDate: string;
}

// Budget types
export interface Budget {
    id: number;
    userId: number;
    categoryId: number;
    categoryName?: string;
    amount: number;
    month: string;
    createdAt: string;
}

export interface BudgetInput {
    categoryId: number;
    amount: number;
    month: string;
}

export interface BudgetStatus extends Budget {
    spent: number;
    percentage: number;
}

// Savings types
export interface SavingsGoal {
    id: number;
    userId: number;
    name: string;
    targetAmount: number;
    currentAmount: number;
    deadline?: string;
    isActive: boolean;
    createdAt: string;
}

export interface SavingsGoalInput {
    name: string;
    targetAmount: number;
    currentAmount: number;
    deadline?: string;
}
