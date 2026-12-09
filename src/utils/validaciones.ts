export function esFechaPasada(
  fecha: string,
  hora: string,
  ahora: Date = new Date(),
): boolean {
  const momento = new Date(fecha + "T" + hora);
  return momento < ahora;
}

export function horarioOcupado(
  ocupadas: { hora: string }[],
  hora: string,
): boolean {
  return ocupadas.some((t) => t.hora.substring(0, 5) === hora.substring(0, 5));
}
