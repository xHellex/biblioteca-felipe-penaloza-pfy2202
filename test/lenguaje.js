// Términos técnicos que no deben aparecer en un mensaje para la persona (feedback de S7).
// La ayuda técnica va en la consola (registrarFallo) y en el README, no en la pantalla.
// Cada término va entre límites de palabra (\b) y sin distinguir mayúsculas: así "api" no
// se confunde dentro de "rápida" o "terapia".
export const TERMINOS_TECNICOS = /\b(devtools|service ?workers?|bypass|msw|graphql|api|fetch|mocks?|json|https?|status|endpoint)\b/i
