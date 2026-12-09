import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

// Test de integración: prueba la API entera (Express + rutas + middlewares)
// haciendo pedidos HTTP de verdad, sin levantar el servidor.
describe("API de Lumina Studio", () => {
  it("GET /turnos sin token responde 401", async () => {
    const respuesta = await request(app).get("/turnos");

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toBe("No estás autorizado");
  });

  it("POST /auth/login sin datos responde 400", async () => {
    const respuesta = await request(app).post("/auth/login").send({});

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toBe("Faltan el email o la contraseña");
  });

  it("GET /turnos/mios con un token inventado responde 401", async () => {
    const respuesta = await request(app)
      .get("/turnos/mios")
      .set("Authorization", "Bearer token-inventado");

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toBe("Sesión vencida o inválida");
  });
});