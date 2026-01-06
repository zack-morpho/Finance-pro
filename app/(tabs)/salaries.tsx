import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    RefreshControl,
} from 'react-native';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { SalaryCard } from '../../components/SalaryCard';
import { authService } from '../../services/auth.service';
import { salaryService } from '../../services/salary.service';
import { Colors } from '../../constants/colors';
import { Salary } from '../../types';

export default function SalariesScreen() {
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [currentSalary, setCurrentSalary] = useState<Salary | null>(null);
    const [salaryHistory, setSalaryHistory] = useState<Salary[]>([]);

    const [month, setMonth] = useState('');
    const [grossSalary, setGrossSalary] = useState('');
    const [primes, setPrimes] = useState('');
    const [deductions, setDeductions] = useState('');
    const [netSalary, setNetSalary] = useState('0.00');

    useEffect(() => {
        loadData();
        setCurrentMonth();
    }, []);

    useEffect(() => {
        calculateNetSalary();
    }, [grossSalary, primes, deductions]);

    const setCurrentMonth = () => {
        const now = new Date();
        const monthStr = now.toISOString().slice(0, 7);
        setMonth(monthStr);
    };

    const loadData = async () => {
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            const [current, history] = await Promise.all([
                salaryService.getCurrentMonthSalary(userId),
                salaryService.getSalaryHistory(userId, 6),
            ]);

            setCurrentSalary(current);
            setSalaryHistory(history);
        } catch (error) {
            console.error('Error loading salaries:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const calculateNetSalary = () => {
        const gross = parseFloat(grossSalary) || 0;
        const primesVal = parseFloat(primes) || 0;
        const deductionsVal = parseFloat(deductions) || 0;
        const net = gross + primesVal - deductionsVal;
        setNetSalary(net.toFixed(2));
    };

    const handleSave = async () => {
        if (!month || !grossSalary) {
            Alert.alert('Erreur', 'Veuillez remplir au moins le mois et le salaire brut');
            return;
        }

        setLoading(true);
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await salaryService.createOrUpdateSalary(userId, {
                month,
                grossSalary: parseFloat(grossSalary),
                primes: parseFloat(primes) || 0,
                deductions: parseFloat(deductions) || 0,
            });

            Alert.alert('Succès', 'Salaire enregistré avec succès');
            resetForm();
            loadData();
        } catch (error) {
            Alert.alert('Erreur', 'Impossible d\'enregistrer le salaire');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setCurrentMonth();
        setGrossSalary('');
        setPrimes('');
        setDeductions('');
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {/* Current Salary Display */}
            {currentSalary && <SalaryCard salary={currentSalary} />}

            {/* Add/Edit Salary Form */}
            <Card>
                <Text style={styles.cardTitle}>Ajouter/Modifier un salaire</Text>

                <Input
                    label="Mois (AAAA-MM)"
                    value={month}
                    onChangeText={setMonth}
                    placeholder="2024-01"
                />

                <Input
                    label="Salaire brut (DH)"
                    value={grossSalary}
                    onChangeText={setGrossSalary}
                    placeholder="5000.00"
                    keyboardType="decimal-pad"
                />

                <Input
                    label="Primes (DH)"
                    value={primes}
                    onChangeText={setPrimes}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                />

                <Input
                    label="Déductions (DH)"
                    value={deductions}
                    onChangeText={setDeductions}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                />

                <View style={styles.netSalaryContainer}>
                    <Text style={styles.netSalaryLabel}>Salaire net calculé:</Text>
                    <Text style={styles.netSalaryValue}>{netSalary} DH</Text>
                </View>

                <Button
                    title="Enregistrer"
                    onPress={handleSave}
                    loading={loading}
                />
            </Card>

            {/* Salary History */}
            {salaryHistory.length > 0 && (
                <Card>
                    <Text style={styles.cardTitle}>Historique des salaires</Text>
                    {salaryHistory.map((salary) => (
                        <View key={salary.id} style={styles.historyItem}>
                            <Text style={styles.historyMonth}>{formatMonth(salary.month)}</Text>
                            <Text style={styles.historyAmount}>{salary.netSalary.toFixed(2)} DH</Text>
                        </View>
                    ))}
                </Card>
            )}
        </ScrollView>
    );
}

const formatMonth = (month: string): string => {
    const [year, monthNum] = month.split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        padding: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 700,
        color: Colors.text,
        marginBottom: 16,
    },
    netSalaryContainer: {
        backgroundColor: Colors.surfaceLight,
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    netSalaryLabel: {
        fontSize: 16,
        fontWeight: 600,
        color: Colors.text,
    },
    netSalaryValue: {
        fontSize: 20,
        fontWeight: 700,
        color: Colors.primary,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
    },
    historyMonth: {
        fontSize: 15,
        color: Colors.text,
        textTransform: 'capitalize',
    },
    historyAmount: {
        fontSize: 16,
        fontWeight: 600,
        color: Colors.primary,
    },
});
