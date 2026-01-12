import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Salary } from '../types';
import { Card } from './Card';

interface SalaryCardProps {
    salary: Salary;
}

export const SalaryCard: React.FC<SalaryCardProps> = ({ salary }) => {
    const { theme } = useTheme();
    const { t, language, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const dateLocale = language === 'ar' ? 'ar-SA' : language === 'en' ? 'en-US' : 'fr-FR';

    const formatMonth = (month: string): string => {
        const [year, monthNum] = month.split('-');
        const date = new Date(parseInt(year), parseInt(monthNum) - 1);
        return date.toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' });
    };

    const formatCurrency = (amount: number): string => {
        return `${amount.toFixed(2)} DH`;
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };
    const labelAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <Card style={styles(Colors).card}>
            <View style={{ alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                <Text style={[styles(Colors).title, textAlign]}>{t('monthly_view')}</Text>
                <Text style={[styles(Colors).month, textAlign]}>{formatMonth(salary.month)}</Text>
            </View>

            <View style={styles(Colors).divider} />

            <View style={[styles(Colors).row, alignStyle]}>
                <Text style={[styles(Colors).label, labelAlign]}>{t('gross_salary')}</Text>
                <Text style={styles(Colors).value}>{formatCurrency(salary.grossSalary)}</Text>
            </View>

            {salary.primes > 0 && (
                <View style={[styles(Colors).row, alignStyle]}>
                    <Text style={[styles(Colors).label, styles(Colors).positive, labelAlign]}>+ {t('bonus')}</Text>
                    <Text style={[styles(Colors).value, styles(Colors).positive]}>+{formatCurrency(salary.primes)}</Text>
                </View>
            )}

            {salary.deductions > 0 && (
                <View style={[styles(Colors).row, alignStyle]}>
                    <Text style={[styles(Colors).label, styles(Colors).negative, labelAlign]}>- {t('deductions')}</Text>
                    <Text style={[styles(Colors).value, styles(Colors).negative]}>-{formatCurrency(salary.deductions)}</Text>
                </View>
            )}

            <View style={styles(Colors).divider} />

            <View style={[styles(Colors).row, alignStyle]}>
                <Text style={[styles(Colors).netLabel, labelAlign]}>{t('net_salary')}</Text>
                <Text style={styles(Colors).netValue}>{formatCurrency(salary.netSalary)}</Text>
            </View>
        </Card>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    card: {
        backgroundColor: Colors.primary,
    },
    title: {
        ...Typography.caption,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
    },
    month: {
        ...Typography.h3,
        color: Colors.textInverse,
        marginBottom: Spacing.md,
        textTransform: 'capitalize',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginVertical: Spacing.sm,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 6,
    },
    label: {
        ...Typography.body,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    value: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.textInverse,
    },
    positive: {
        color: '#34D399',
    },
    negative: {
        color: '#FCA5A5',
    },
    netLabel: {
        ...Typography.bodyLarge,
        fontWeight: '700',
        color: Colors.textInverse,
    },
    netValue: {
        ...Typography.number,
        fontSize: 22,
        color: Colors.textInverse,
    },
});
