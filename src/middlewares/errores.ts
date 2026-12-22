import { Request, Response, NextFunction } from "express";

// Responde en JSON cuando se pide una ruta que no existe.
export function rutaNoEncontrada(req: Request, res: Response) {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
}

// Middleware central de errores: cualquier error que no se haya manejado en
// una ruta llega acá, y siempre se responde con { mensaje } en JSON.
export function manejarErrores(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ mensaje: "Los datos enviados no tienen un formato válido" });
  }

  switch (error.name) {
    case "SequelizeValidationError":
      return res.status(400).json({ mensaje: "Los datos enviados no son válidos" });
    case "SequelizeUniqueConstraintError":
      return res.status(409).json({ mensaje: "Ya existe un registro con esos datos" });
    case "SequelizeForeignKeyConstraintError":
      return res.status(409).json({
        mensaje: "La operación usa datos que no existen o que están en uso",
      });
  }

  // El detalle queda solo en la consola del servidor, nunca en la respuesta.
  console.error(error);
  res.status(500).json({ mensaje: "Ocurrió un error en el servidor" });
}
