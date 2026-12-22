/** Takshashila-inspired single dark palette. No theme switching. */
export const colors = {
    // App foundations
    background: '#0D0C13',
    surface: '#15151E',
    surfaceRaised: '#191925',
    surfaceInput: '#17171F',
    surfaceOverlay: '#101016',

    // Borders
    border: '#292833',
    borderSubtle: '#22212B',

    // Text hierarchy
    text: '#F4F2F7',
    textSecondary: '#B9B6C4',
    textMuted: '#777583',
    textDisabled: '#555360',

    // Accents
    purple: '#B77AEF',
    purpleStrong: '#7136C5',
    purpleSoft: '#2B1D3B',
    teal: '#35C8B2',
    tealSoft: '#102B2C',
    danger: '#E66B78',

    // Utility
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;
