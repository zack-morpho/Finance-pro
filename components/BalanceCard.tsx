import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface BalanceCardProps {
    balance: number;
    income: number;
    expenses: number;
    currency?: string;
    style?: ViewStyle;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
    balance,
    income,
    expenses,
    currency = 'DH',
    style,
}) => {
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const isPositive = balance >= 0;
    const sign = isPositive ? '+' : '';

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : {};
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <View style={[styles(Colors).container, style]}>
            {/* Balance principal */}
            <Text style={[styles(Colors).label, textAlign]}>{t('total_balance')}</Text>
            <Text style={[
                styles(Colors).balance,
                textAlign,
                { color: isPositive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.9)' }
            ]}>
                {sign}{balance.toLocaleString('fr-FR')} {currency}
            </Text>

            {/* Revenus & Dépenses */}
            <View style={[styles(Colors).row, alignStyle]}>
                <View style={styles(Colors).item}>
                    <Text style={[styles(Colors).itemLabel, textAlign]}>{t('income')}</Text>
                    <Text style={[styles(Colors).itemValue, textAlign]}>
                        {income.toLocaleString('fr-FR')} {currency}
                    </Text>
                </View>

                <View style={styles(Colors).divider} />

                <View style={styles(Colors).item}>
                    <Text style={[styles(Colors).itemLabel, textAlign]}>{t('expenses')}</Text>
                    <Text style={[styles(Colors).itemValue, textAlign]}>
                        {expenses.toLocaleString('fr-FR')} {currency}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    container: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        ...Shadows.xl,
        shadowColor: Colors.primary,
        shadowOpacity: 0.3,
    },
    label: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
        fontWeight: '500',
    },
    balance: {
        fontSize: 36,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: Spacing.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    item: {
        flex: 1,
    },
    itemLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        marginBottom: 2,
    },
    itemValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    divider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginHorizontal: Spacing.md,
    },
});
