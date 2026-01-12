import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps, ViewStyle, TouchableOpacity } from 'react-native';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
    leftIcon?: string;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    containerStyle,
    style,
    secureTextEntry,
    leftIcon,
    ...props
}) => {
    const { theme } = useTheme();
    const Colors = Themes[theme];
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isSecure = secureTextEntry && !isPasswordVisible;

    return (
        <View style={[styles(Colors).container, containerStyle]}>
            {label && <Text style={styles(Colors).label}>{label}</Text>}
            <View
                style={[
                    styles(Colors).inputWrapper,
                    isFocused && styles(Colors).inputFocused,
                    error && styles(Colors).inputError,
                    style
                ]}
            >
                {leftIcon && (
                    <Ionicons
                        name={leftIcon as any}
                        size={20}
                        color={isFocused ? Colors.primary : Colors.textTertiary}
                        style={styles(Colors).leftIcon}
                    />
                )}
                <TextInput
                    style={styles(Colors).input}
                    placeholderTextColor={Colors.textTertiary}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    secureTextEntry={isSecure}
                    {...props}
                />
                {secureTextEntry && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                        style={styles(Colors).eyeIcon}
                    >
                        <Ionicons
                            name={isPasswordVisible ? 'eye-off' : 'eye'}
                            size={20}
                            color={Colors.textSecondary}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles(Colors).error}>{error}</Text>}
        </View>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    label: {
        ...Typography.caption,
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    inputWrapper: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 50,
    },
    leftIcon: {
        marginLeft: Spacing.md,
        marginRight: -4,
    },
    input: {
        flex: 1,
        paddingHorizontal: Spacing.md,
        paddingVertical: 12,
        ...Typography.bodyLarge,
        color: Colors.text,
        height: '100%',
    },
    inputFocused: {
        borderColor: Colors.primary,
        borderWidth: 2,
    },
    inputError: {
        borderColor: Colors.error,
        borderWidth: 2,
    },
    eyeIcon: {
        padding: 10,
        marginRight: 4,
    },
    error: {
        color: Colors.error,
        ...Typography.bodySmall,
        marginTop: 4,
    },
});
