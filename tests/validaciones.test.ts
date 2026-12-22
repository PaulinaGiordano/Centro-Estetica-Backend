import { describe, it, expect } from "vitest";
import { esFechaPasada, horarioOcupado } from "../src/utils/validaciones";
import {
  diaDeLaSemana,
  horaDentroDeHorarios,
  esEstadoValido,
} from "../src/utils/validaciones";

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

describe("Horarios del profesional", () => {
  const horarios = [{ hora_inicio: "09:00:00", hora_fin: "13:00:00" }];

  it("acepta una hora dentro del horario", () => {
    expect(horaDentroDeHorarios(horarios, "10:00")).toBe(true);
  });

  it("rechaza una hora fuera del horario", () => {
    expect(horaDentroDeHorarios(horarios, "03:00")).toBe(false);
    expect(horaDentroDeHorarios(horarios, "13:00")).toBe(false);
  });

  it("rechaza si el profesional no atiende ese día", () => {
    expect(horaDentroDeHorarios([], "10:00")).toBe(false);
  });

  it("calcula el día de la semana", () => {
    expect(diaDeLaSemana("2026-12-27")).toBe("Domingo");
    expect(diaDeLaSemana("2026-12-21")).toBe("Lunes");
  });
});

describe("Estados del turno", () => {
  it("acepta solo Pendiente, Confirmado o Cancelado", () => {
    expect(esEstadoValido("Pendiente")).toBe(true);
    expect(esEstadoValido("Confirmado")).toBe(true);
    expect(esEstadoValido("Cancelado")).toBe(true);
    expect(esEstadoValido("En curso")).toBe(false);
    expect(esEstadoValido(undefined)).toBe(false);
  });
});
