/**
 * Typography System
 * Hiérarchie typographique cohérente pour l'application
 */

export const Typography = {
    // Headlines
    h1: {
        fontSize: 32,
        fontWeight: '700' as const,
        lineHeight: 40,
    },
    h2: {
        fontSize: 24,
        fontWeight: '700' as const,
        lineHeight: 32,
    },
    h3: {
        fontSize: 20,
        fontWeight: '600' as const,
        lineHeight: 28,
    },
    h4: {
        fontSize: 18,
        fontWeight: '600' as const,
        lineHeight: 24,
    },

    // Body Text
    bodyLarge: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 24,
    },
    body: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 20,
    },
    bodySmall: {
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 16,
    },

    // Special
    caption: {
        fontSize: 12,
        fontWeight: '500' as const,
        letterSpacing: 0.5,
    },
    button: {
        fontSize: 16,
        fontWeight: '600' as const,
    },

    // Numbers (for amounts)
    number: {
        fontSize: 28,
        fontWeight: '700' as const,
    },
    numberLarge: {
        fontSize: 36,
        fontWeight: '700' as const,
    },
};

export type TypographyKey = keyof typeof Typography;
