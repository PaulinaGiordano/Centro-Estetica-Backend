import fs from "fs";

// Opciones de la conexión segura (TLS) con la base.
// Se verifica que el certificado del servidor sea válido, así nadie puede
// hacerse pasar por la base de datos. TiDB Cloud usa un certificado de una
// autoridad pública, que Node ya reconoce. Si otro proveedor usa una autoridad
// propia, se puede indicar su certificado con la variable DB_SSL_CA (ruta).
export function opcionesSSL() {
  const opciones: { rejectUnauthorized: boolean; minVersion: string; ca?: string } = {
    rejectUnauthorized: true,
    minVersion: "TLSv1.2",
  };

  if (process.env.DB_SSL_CA) {
    opciones.ca = fs.readFileSync(process.env.DB_SSL_CA, "utf8");
  }

  return opciones;
}
