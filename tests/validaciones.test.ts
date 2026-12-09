import { describe, it, expect } from "vitest";
import { esFechaPasada, horarioOcupado } from "../src/utils/validaciones";

describe("Validaciones de turnos", () => {
  const ahora = new Date("2026-12-10T12:00:00");

  it("detecta una fecha que ya pasó", () => {
    expect(esFechaPasada("2026-12-09", "15:00", ahora)).toBe(true);
  });

  it("acepta una fecha futura", () => {
    expect(esFechaPasada("2026-12-11", "09:00", ahora)).toBe(false);
  });

  it("detecta un horario ocupado aunque la base lo devuelva con segundos", () => {
    const ocupadas = [{ hora: "10:00:00" }, { hora: "11:00:00" }];
    expect(horarioOcupado(ocupadas, "10:00")).toBe(true);
    expect(horarioOcupado(ocupadas, "12:00")).toBe(false);
  });
});
