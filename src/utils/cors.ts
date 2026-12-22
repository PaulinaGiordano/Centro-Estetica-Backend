// Orígenes (páginas) que pueden llamar a la API desde el navegador.
// Se pueden cambiar con la variable CORS_ORIGINS, separados por comas.
const ORIGENES_POR_DEFECTO = [
  "http://localhost:4200",
  "https://centro-estetica-frontend.onrender.com",
];

export function origenesPermitidos(): string[] {
  const variable = process.env.CORS_ORIGINS;
  if (!variable) {
    return ORIGENES_POR_DEFECTO;
  }
  return variable
    .split(",")
    .map((origen) => origen.trim())
    .filter((origen) => origen.length > 0);
}

// Los pedidos sin origen (Postman, otro servidor, los tests) no vienen de un
// navegador, así que CORS no aplica y se dejan pasar.
export function origenPermitido(origen: string | undefined): boolean {
  return !origen || origenesPermitidos().includes(origen);
}
