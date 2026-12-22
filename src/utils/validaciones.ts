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

export function diaDeLaSemana(fecha: string): string {
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  return dias[new Date(fecha + "T00:00:00").getDay()];
}

export function horaDentroDeHorarios(
  horarios: { hora_inicio: string; hora_fin: string }[],
  hora: string,
): boolean {
  const texto = hora.substring(0, 5);
  if (!/^\d{2}:00$/.test(texto)) {
    return false;
  }
  const h = Number(texto.substring(0, 2));
  return horarios.some(
    (x) =>
      h >= Number(x.hora_inicio.substring(0, 2)) &&
      h < Number(x.hora_fin.substring(0, 2)),
  );
}

export const ESTADOS_TURNO = ["Pendiente", "Confirmado", "Cancelado"];

export function esEstadoValido(estado: unknown): boolean {
  return typeof estado === "string" && ESTADOS_TURNO.includes(estado);
}
