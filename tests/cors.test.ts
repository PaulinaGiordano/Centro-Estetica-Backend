import { describe, it, expect, afterEach } from "vitest";
import { origenPermitido, origenesPermitidos } from "../src/utils/cors";

describe("CORS", () => {
  afterEach(() => {
    delete process.env.CORS_ORIGINS;
  });

  it("deja pasar al front de Render y a localhost", () => {
    expect(origenPermitido("http://localhost:4200")).toBe(true);
    expect(origenPermitido("https://centro-estetica-frontend.onrender.com")).toBe(true);
  });

  it("rechaza otras páginas", () => {
    expect(origenPermitido("https://pagina-cualquiera.com")).toBe(false);
  });

  it("deja pasar los pedidos sin origen (no vienen de un navegador)", () => {
    expect(origenPermitido(undefined)).toBe(true);
  });

  it("se puede configurar con CORS_ORIGINS", () => {
    process.env.CORS_ORIGINS = "https://uno.com, https://dos.com";
    expect(origenesPermitidos()).toEqual(["https://uno.com", "https://dos.com"]);
    expect(origenPermitido("http://localhost:4200")).toBe(false);
  });
});
