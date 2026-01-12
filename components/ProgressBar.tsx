import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Themes } from '../constants/colors';
import { useTheme } from '../context/ThemeContext';

interface ProgressBarProps {
    progress: number; // 0 to 100
    label?: string;
    subLabel?: string;
    color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, label, subLabel, color }) => {
    const { theme } = useTheme();
    const Colors = Themes[theme];

    const clampedProgress = Math.min(Math.max(progress, 0), 100);
    const barColor = color || (clampedProgress > 90 ? Colors.error : clampedProgress > 75 ? Colors.warning : Colors.success);

    return (
        <View style={styles.container}>
            {(label || subLabel) && (
                <View style={styles.header}>
                    {label && <Text style={[styles.label, { color: Colors.text }]}>{label}</Text>}
                    {subLabel && <Text style={[styles.subLabel, { color: Colors.textSecondary }]}>{subLabel}</Text>}
                </View>
            )}
            <View style={[styles.background, { backgroundColor: Colors.border }]}>
                <View
                    style={[
                        styles.fill,
                        {
                            width: `${clampedProgress}%`,
                            backgroundColor: barColor
                        }
                    ]}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 8,
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
    },
    subLabel: {
        fontSize: 12,
    },
    background: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: 4,
    },
});
