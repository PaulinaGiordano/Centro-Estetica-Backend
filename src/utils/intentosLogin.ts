// Límite de intentos fallidos de login, guardado en memoria.
// Después de MAX_INTENTOS fallos seguidos, esa clave (IP o email) queda
// bloqueada durante BLOQUEO_MS.

export const MAX_INTENTOS = 5;
export const BLOQUEO_MS = 15 * 60 * 1000;

const intentos = new Map<string, { fallos: number; ultimoFallo: number }>();

export function estaBloqueado(clave: string, ahora: number = Date.now()): boolean {
  const registro = intentos.get(clave);
  if (!registro) {
    return false;
  }
  if (ahora - registro.ultimoFallo > BLOQUEO_MS) {
    intentos.delete(clave);
    return false;
  }
  return registro.fallos >= MAX_INTENTOS;
}

export function registrarFallo(clave: string, ahora: number = Date.now()) {
  const registro = intentos.get(clave);
  if (!registro || ahora - registro.ultimoFallo > BLOQUEO_MS) {
    intentos.set(clave, { fallos: 1, ultimoFallo: ahora });
  } else {
    registro.fallos++;
    registro.ultimoFallo = ahora;
  }
}

export function limpiarIntentos(clave: string) {
  intentos.delete(clave);
}
