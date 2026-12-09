import { describe, it, expect, vi, beforeAll } from "vitest";
import jwt from "jsonwebtoken";
import { verificarToken, soloAdmin } from "../src/middlewares/auth";

// Arma un "res" falso para ver qué status y qué json devolvió el middleware
function respuestaFalsa() {
  const res: any = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
}

describe("Middleware de autenticación", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "clave-de-prueba";
  });

  it("verificarToken devuelve 401 si no viene el token", () => {
    const req: any = { headers: {} };
    const res = respuestaFalsa();
    const next = vi.fn();

    verificarToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("verificarToken deja pasar con un token válido", () => {
    const token = jwt.sign({ idAdmin: 1, rol: "admin" }, "clave-de-prueba");
    const req: any = { headers: { authorization: "Bearer " + token } };
    const res = respuestaFalsa();
    const next = vi.fn();

    verificarToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.usuario.rol).toBe("admin");
  });

  it("soloAdmin devuelve 403 si el rol es cliente", () => {
    const req: any = { usuario: { rol: "cliente" } };
    const res = respuestaFalsa();
    const next = vi.fn();

    soloAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});