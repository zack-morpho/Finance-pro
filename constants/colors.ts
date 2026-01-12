const light = {
    // Primary Colors (Modern Indigo)
    primary: '#6366F1',
    primaryDark: '#4F46E5',
    primaryLight: '#818CF8',

    // Financial Colors
    secondary: '#10B981',
    secondaryDark: '#059669',
    secondaryLight: '#34D399',
    accent: '#F59E0B',
    accentDark: '#D97706',
    accentLight: '#FBBF24',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Backgrounds & Surfaces
    background: '#F9FAFB',
    surface: '#FFFFFF',
    surfaceLight: '#F3F4F6',
    surfaceElevated: '#FFFFFF',

    // Text
    text: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textLight: '#9CA3AF',
    textInverse: '#FFFFFF',

    // Borders & Dividers
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    divider: '#E5E7EB',

    // Shadows
    shadow: 'rgba(0, 0, 0, 0.08)',
    shadowMedium: 'rgba(0, 0, 0, 0.12)',
    shadowStrong: 'rgba(0, 0, 0, 0.16)',

    // Category Colors (for backwards compatibility)
    wifi: '#3B82F6',
    electricity: '#F59E0B',
    water: '#06B6D4',
    transport: '#8B5CF6',
    food: '#10B981',
    other: '#6B7280',
};

const dark = {
    // Primary Colors (Luminous Indigo)
    primary: '#818CF8',
    primaryDark: '#6366F1',
    primaryLight: '#A5B4FC',

    // Financial Colors
    secondary: '#34D399',
    secondaryDark: '#10B981',
    secondaryLight: '#6EE7B7',
    accent: '#FBBF24',
    accentDark: '#F59E0B',
    accentLight: '#FDE68A',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',

    // Backgrounds & Surfaces
    background: '#0F172A',  // Slate 900
    surface: '#1E293B',     // Slate 800
    surfaceLight: '#334155', // Slate 700
    surfaceElevated: '#1E293B',

    // Text
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',
    textLight: '#64748B',
    textInverse: '#111827',

    // Borders & Dividers
    border: '#334155',
    borderLight: '#1E293B',
    divider: '#334155',

    // Shadows (more pronounced in dark)
    shadow: 'rgba(0, 0, 0, 0.3)',
    shadowMedium: 'rgba(0, 0, 0, 0.4)',
    shadowStrong: 'rgba(0, 0, 0, 0.5)',

    // Category Colors
    wifi: '#60A5FA',
    electricity: '#FBBF24',
    water: '#22D3EE',
    transport: '#A78BFA',
    food: '#34D399',
    other: '#9CA3AF',
};

export const Themes = { light, dark };
export const Colors = light; // For backwards compatibility during migration
