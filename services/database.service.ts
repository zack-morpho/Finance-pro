import * as SQLite from 'expo-sqlite';
import { DEFAULT_CATEGORIES } from '../constants/categories';

const DB_NAME = 'salary_expense.db';

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async init(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(DB_NAME);
      await this.createTables();
      await this.seedCategories();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Users table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        fullName TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Categories table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL
      );
    `);

    // Salaries table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS salaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        month TEXT NOT NULL,
        grossSalary REAL NOT NULL,
        primes REAL DEFAULT 0,
        deductions REAL DEFAULT 0,
        netSalary REAL NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id),
        UNIQUE(userId, month)
      );
    `);

    // Expenses table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        categoryId INTEGER NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      );
    `);

    console.log('Tables created successfully');
  }

  private async seedCategories(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Check if categories already exist
    const result = await this.db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM categories'
    );

    if (result && result.count === 0) {
      // Insert default categories
      for (const category of DEFAULT_CATEGORIES) {
        await this.db.runAsync(
          'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
          [category.name, category.icon, category.color]
        );
      }
      console.log('Categories seeded successfully');
    }
  }

  async runAsync(query: string, params?: any[]): Promise<SQLite.SQLiteRunResult> {
    if (!this.db) throw new Error('Database not initialized');
    return params ? this.db.runAsync(query, params) : this.db.runAsync(query);
  }

  async getFirstAsync<T>(query: string, params?: any[]): Promise<T | null> {
    if (!this.db) throw new Error('Database not initialized');
    return params ? this.db.getFirstAsync<T>(query, params) : this.db.getFirstAsync<T>(query);
  }

  async getAllAsync<T>(query: string, params?: any[]): Promise<T[]> {
    if (!this.db) throw new Error('Database not initialized');
    return params ? this.db.getAllAsync<T>(query, params) : this.db.getAllAsync<T>(query);
  }

  async execAsync(query: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.execAsync(query);
  }
}

export const databaseService = new DatabaseService();
