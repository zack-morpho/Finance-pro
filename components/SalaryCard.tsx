import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Salary } from '../types';
import { Card } from './Card';
import { Colors } from '../constants/colors';

interface SalaryCardProps {
    salary: Salary;
}

export const SalaryCard: React.FC<SalaryCardProps> = ({ salary }) => {
    return (
        <Card style={styles.card}>
            <Text style={styles.title}>Salaire du mois</Text>
            <Text style={styles.month}>{formatMonth(salary.month)}</Text>

            <View style={styles.divider} />

            <View style={styles.row}>
                <Text style={styles.label}>Salaire brut</Text>
                <Text style={styles.value}>{formatCurrency(salary.grossSalary)}</Text>
            </View>

            {salary.primes > 0 && (
                <View style={styles.row}>
                    <Text style={[styles.label, styles.positive]}>+ Primes</Text>
                    <Text style={[styles.value, styles.positive]}>+{formatCurrency(salary.primes)}</Text>
                </View>
            )}

            {salary.deductions > 0 && (
                <View style={styles.row}>
                    <Text style={[styles.label, styles.negative]}>- Déductions</Text>
                    <Text style={[styles.value, styles.negative]}>-{formatCurrency(salary.deductions)}</Text>
                </View>
            )}

            <View style={styles.divider} />

            <View style={styles.row}>
                <Text style={styles.netLabel}>Salaire net</Text>
                <Text style={styles.netValue}>{formatCurrency(salary.netSalary)}</Text>
            </View>
        </Card>
    );
};

const formatMonth = (month: string): string => {
    const [year, monthNum] = month.split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
};

const formatCurrency = (amount: number): string => {
    return `${amount.toFixed(2)} DH`;
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.primary,
    },
    title: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
    },
    month: {
        fontSize: 18,
        fontWeight: 700,
        color: '#FFFFFF',
        marginBottom: 16,
        textTransform: 'capitalize',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginVertical: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 6,
    },
    label: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    value: {
        fontSize: 14,
        fontWeight: 600,
        color: '#FFFFFF',
    },
    positive: {
        color: '#34D399',
    },
    negative: {
        color: '#FCA5A5',
    },
    netLabel: {
        fontSize: 16,
        fontWeight: 700,
        color: '#FFFFFF',
    },
    netValue: {
        fontSize: 20,
        fontWeight: 700,
        color: '#FFFFFF',
    },
});
