// Script pour exporter la base de données SQLite
// Ajoutez ce code dans votre app pour exporter la DB

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportDatabase() {
    const dbPath = `${FileSystem.documentDirectory}SQLite/salary_expense.db`;

    try {
        const dbExists = await FileSystem.getInfoAsync(dbPath);

        if (dbExists.exists) {
            // Copier vers un emplacement accessible
            const exportPath = `${FileSystem.cacheDirectory}salary_expense_export.db`;
            await FileSystem.copyAsync({
                from: dbPath,
                to: exportPath
            });

            // Partager le fichier
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(exportPath);
            } else {
                console.log('Database exported to:', exportPath);
            }
        } else {
            console.log('Database not found at:', dbPath);
        }
    } catch (error) {
        console.error('Error exporting database:', error);
    }
}
