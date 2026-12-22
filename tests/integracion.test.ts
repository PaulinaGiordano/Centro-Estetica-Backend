import { describe, it, expect, beforeAll } from "vitest";
import jwt from "jsonwebtoken";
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

  describe("Errores en JSON", () => {
    let tokenAdmin = "";

    beforeAll(() => {
      process.env.JWT_SECRET = "clave-de-prueba";
      tokenAdmin = jwt.sign({ idAdmin: 1, rol: "admin" }, "clave-de-prueba");
    });

    it("una ruta que no existe responde 404 en JSON", async () => {
      const respuesta = await request(app).get("/no-existe");

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.mensaje).toBe("Ruta no encontrada");
    });

    it("un JSON mal armado responde 400 en JSON", async () => {
      const respuesta = await request(app)
        .post("/auth/login")
        .set("Content-Type", "application/json")
        .send("{ esto no es json");

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.mensaje).toBeDefined();
    });

    it("el admin no puede poner un estado de turno inventado", async () => {
      const respuesta = await request(app)
        .put("/turnos/1")
        .set("Authorization", "Bearer " + tokenAdmin)
        .send({ estado: "En curso" });

      expect(respuesta.status).toBe(400);
    });
  });

  describe("Seguridad", () => {
    it("responde con cabeceras de seguridad", async () => {
      const respuesta = await request(app).get("/no-existe");

      expect(respuesta.headers["x-content-type-options"]).toBe("nosniff");
    });

    it("no le da permiso de CORS a una página que no es la nuestra", async () => {
      const respuesta = await request(app)
        .get("/no-existe")
        .set("Origin", "https://pagina-cualquiera.com");

      expect(respuesta.headers["access-control-allow-origin"]).toBeUndefined();
    });

    it("sí le da permiso de CORS al front", async () => {
      const respuesta = await request(app)
        .get("/no-existe")
        .set("Origin", "http://localhost:4200");

      expect(respuesta.headers["access-control-allow-origin"]).toBe("http://localhost:4200");
    });
  });
});
