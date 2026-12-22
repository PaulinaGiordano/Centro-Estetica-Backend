import { describe, it, expect } from "vitest";
import {
  estaBloqueado,
  registrarFallo,
  limpiarIntentos,
  MAX_INTENTOS,
  BLOQUEO_MS,
} from "../src/utils/intentosLogin";

describe("Límite de intentos de login", () => {
  it("bloquea después de varios intentos fallidos", () => {
    const clave = "email:prueba1@lumina.com";
    for (let i = 0; i < MAX_INTENTOS - 1; i++) {
      registrarFallo(clave, 1000);
    }
    expect(estaBloqueado(clave, 1000)).toBe(false);

    registrarFallo(clave, 1000);
    expect(estaBloqueado(clave, 1000)).toBe(true);
  });

  it("se desbloquea cuando pasa el tiempo de bloqueo", () => {
    const clave = "email:prueba2@lumina.com";
    for (let i = 0; i < MAX_INTENTOS; i++) {
      registrarFallo(clave, 1000);
    }
    expect(estaBloqueado(clave, 1000 + BLOQUEO_MS + 1)).toBe(false);
  });

  it("un login correcto borra los intentos", () => {
    const clave = "email:prueba3@lumina.com";
    for (let i = 0; i < MAX_INTENTOS; i++) {
      registrarFallo(clave, 1000);
    }
    limpiarIntentos(clave);
    expect(estaBloqueado(clave, 1000)).toBe(false);
  });
});
