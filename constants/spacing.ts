/**
 * Spacing System
 * Cohérent spacing basé sur une échelle de 4px
 */

export const Spacing = {
    xs: 4,    // Micro-espaces (gaps minimaux)
    sm: 8,    // Petits gaps (entre icône et texte)
    md: 16,   // Standard (padding de cards)
    lg: 24,   // Grandes sections (margin entre sections)
    xl: 32,   // Espaces majeurs (headers)
    xxl: 48,  // Très grands espaces
};

/**
 * Border Radius System
 */
export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
};

/**
 * Shadow Presets
 */
export const Shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 1,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 4,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
        elevation: 8,
    },
};
