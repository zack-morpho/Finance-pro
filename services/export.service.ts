import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Expense, Salary, MonthlySummary } from '../types';

class ExportService {
    async exportToCSV(expenses: Expense[], filename: string): Promise<void> {
        let csvContent = 'Date,Category,Description,Amount\n';
        expenses.forEach(exp => {
            csvContent += `${exp.date},${exp.categoryName || ''},${exp.description || ''},${exp.amount}\n`;
        });

        const fileUri = `${(FileSystem as any).documentDirectory}${filename}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csvContent);
        await Sharing.shareAsync(fileUri);
    }

    async exportToPDF(summary: MonthlySummary, expenses: Expense[], filename: string, userName: string, appName: string): Promise<void> {
        const html = `
            <html>
                <head>
                    <style>
                        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
                        .header { text-align: center; margin-bottom: 40px; }
                        h1 { color: #10B981; font-size: 28px; margin: 0; }
                        .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
                        
                        .meta-info { margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
                        .user-info { font-size: 16px; font-weight: bold; }
                        .report-date { font-size: 14px; color: #888; }

                        .summary-card { background: #f8f9fa; border-radius: 12px; padding: 25px; margin-bottom: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
                        .summary-row { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 16px; }
                        .summary-row.total { border-top: 1px solid #ddd; margin-top: 15px; padding-top: 15px; font-weight: bold; font-size: 18px; }
                        .amount { font-family: monospace; font-weight: 600; }
                        .income { color: #10B981; }
                        .expense { color: #EF4444; }

                        h2 { font-size: 20px; color: #1F2937; margin-bottom: 20px; border-left: 4px solid #10B981; padding-left: 10px; }
                        
                        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
                        th { background: #f3f4f6; text-align: left; padding: 12px; font-weight: 600; color: #4b5563; text-transform: uppercase; font-size: 12px; }
                        td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
                        tr:last-child td { border-bottom: none; }
                        
                        .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #eee; padding-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>${appName}</h1>
                        <div class="subtitle">Rapport Financier Professionnel</div>
                    </div>

                    <div class="meta-info">
                        <div class="user-info">
                            Utilisateur: ${userName}
                        </div>
                        <div class="report-date">
                            Période: ${summary.month}
                        </div>
                    </div>

                    <div class="summary-card">
                        <div class="summary-row">
                            <span>Total Revenus</span>
                            <span class="amount income">+${summary.totalSalary.toFixed(2)} DH</span>
                        </div>
                        <div class="summary-row">
                            <span>Total Dépenses</span>
                            <span class="amount expense">-${summary.totalExpenses.toFixed(2)} DH</span>
                        </div>
                        <div class="summary-row total">
                            <span>Reste</span>
                            <span class="amount">${summary.balance.toFixed(2)} DH</span>
                        </div>
                    </div>

                    <h2>Détail des dépenses</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Catégorie</th>
                                <th>Description</th>
                                <th style="text-align: right;">Montant</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expenses.map(exp => `
                                <tr>
                                    <td>${exp.date}</td>
                                    <td>${exp.categoryName || '-'}</td>
                                    <td>${exp.description || '-'}</td>
                                    <td class="amount" style="text-align: right;">${exp.amount.toFixed(2)} DH</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    <div class="footer">
                        Généré par ${appName} le ${new Date().toLocaleDateString()}
                    </div>
                </body>
            </html>
        `;

        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    }
}

export const exportService = new ExportService();
