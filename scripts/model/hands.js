// Hände der Grundvariante (Schere Stein Papier)
export const BASIC_HANDS = ['scissors', 'rock', 'paper'];

// Hände der Variante mit Brunnen und Streichholz
export const EXTENDED_HANDS = [...BASIC_HANDS, 'well', 'match'];

export function handsFor(isExtendedMode) {
    return isExtendedMode ? EXTENDED_HANDS : BASIC_HANDS;
}
