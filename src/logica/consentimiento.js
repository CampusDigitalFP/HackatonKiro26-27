// Versión vigente de la política de privacidad y registro de aceptación.
export const VERSION_POLITICA = '1.0';

/** Registro que se guarda con el donante al aceptar la política. */
export function registrarConsentimiento(hoy) {
  return { fecha: hoy, version: VERSION_POLITICA };
}
