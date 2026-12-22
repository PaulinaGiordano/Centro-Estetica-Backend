import { Router } from "express";
import { TurnosRepository } from "../repositories/TurnosRepository";
import { verificarToken, soloAdmin, soloCliente } from "../middlewares/auth";
import { ProfesionalRepository } from "../repositories/ProfesionalRepository";
import { TratamientosRepository } from "../repositories/TratamientosRepository";
import {
  esFechaPasada,
  diaDeLaSemana,
  horaDentroDeHorarios,
  esEstadoValido,
} from "../utils/validaciones";

const router = Router();
const repo = new TurnosRepository();
const repoProfesionales = new ProfesionalRepository();
const repoTratamientos = new TratamientosRepository();

async function profesionalAtiende(
  idProfesional: number,
  fecha: string,
  hora: string,
) {
  const horarios = await repoProfesionales.findHorarios(
    idProfesional,
    diaDeLaSemana(fecha),
  );
  return horaDentroDeHorarios(horarios, hora);
}

router.get("/mios", verificarToken, soloCliente, async (req, res) => {
  const idCliente = (req as any).usuario.idCliente;
  const turnos = await repo.findByCliente(idCliente);
  res.json(turnos);
});

router.put(
  "/mios/:id/cancelar",
  verificarToken,
  soloCliente,
  async (req, res) => {
    const idCliente = (req as any).usuario.idCliente;
    const turno = await repo.findById(Number(req.params.id));

    if (!turno || turno.idCliente !== idCliente) {
      return res.status(404).json({ mensaje: "Turno no encontrado" });
    }
    if (turno.estado === "Cancelado") {
      return res.status(400).json({ mensaje: "El turno ya está cancelado" });
    }

    await repo.cambiarEstado(turno.idTurno, "Cancelado");
    res.json({ mensaje: "Turno cancelado" });
  },
);

router.put(
  "/mios/:id/reprogramar",
  verificarToken,
  soloCliente,
  async (req, res) => {
    const idCliente = (req as any).usuario.idCliente;
    const turno = await repo.findById(Number(req.params.id));
    const fecha = req.body.fecha;
    const hora = req.body.hora;

    if (!turno || turno.idCliente !== idCliente) {
      return res.status(404).json({ mensaje: "Turno no encontrado" });
    }
    if (turno.estado === "Cancelado") {
      return res
        .status(400)
        .json({ mensaje: "No se puede reprogramar un turno cancelado" });
    }
    if (!fecha || !hora) {
      return res
        .status(400)
        .json({ mensaje: "Elegí la nueva fecha y el horario" });
    }
    if (esFechaPasada(fecha, hora)) {
      return res
        .status(400)
        .json({
          mensaje: "No se puede reprogramar a una fecha u hora que ya pasó",
        });
    }

    if (!(await profesionalAtiende(turno.idProfesional, fecha, hora))) {
      return res.status(400).json({
        mensaje: "El profesional no atiende en ese día y horario",
      });
    }

    const reprogramado = await repo.reprogramarSiEstaLibre(
      turno.idTurno,
      turno.idProfesional,
      fecha,
      hora,
    );
    if (!reprogramado) {
      return res
        .status(409)
        .json({ mensaje: "Ese horario ya está ocupado. Elegí otro." });
    }

    res.json({ mensaje: "Turno reprogramado" });
  },
);

router.get("/", verificarToken, soloAdmin, async (req, res) => {
  const estado = req.query.estado as string | undefined;
  const fecha = req.query.fecha as string | undefined;

  const turnos = await repo.findAll(estado, fecha);
  res.json(turnos);
});

router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  try {
    if (!(await repo.findById(Number(req.params.id)))) {
      return res.status(404).json({ mensaje: "Turno no encontrado" });
    }
    await repo.borrar(Number(req.params.id));
    res.json({ mensaje: "Turno eliminado" });
  } catch (error) {
    res.status(500).json({ mensaje: "No se pudo eliminar el turno" });
  }
});

router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
  const estado = req.body.estado;

  if (!esEstadoValido(estado)) {
    return res.status(400).json({
      mensaje: "El estado tiene que ser Pendiente, Confirmado o Cancelado",
    });
  }

  const turno = await repo.findById(Number(req.params.id));
  if (!turno) {
    return res.status(404).json({ mensaje: "Turno no encontrado" });
  }
  // Un turno cancelado liberó su horario: reactivarlo podría pisar otro turno.
  if (turno.estado === "Cancelado" && estado !== "Cancelado") {
    return res
      .status(409)
      .json({ mensaje: "Un turno cancelado no se puede reactivar" });
  }

  await repo.cambiarEstado(turno.idTurno, estado);
  res.json({ mensaje: "Turno actualizado" });
});

router.post("/", verificarToken, soloCliente, async (req, res) => {
  try {
    const idCliente = (req as any).usuario.idCliente;
    const fecha = req.body.fecha;
    const hora = req.body.hora;
    const observaciones = req.body.observaciones || "";
    const idProfesional = req.body.idProfesional;
    const idTratamiento = req.body.idTratamiento;

    if (!fecha || !hora || !idProfesional || !idTratamiento) {
      return res.status(400).json({ mensaje: "Faltan datos del turno" });
    }
    if (esFechaPasada(fecha, hora)) {
      return res
        .status(400)
        .json({
          mensaje: "No se puede sacar un turno en una fecha u hora que ya pasó",
        });
    }

    const profesional = (await repoProfesionales.findById(
      Number(idProfesional),
    )) as any;
    const tratamiento = (await repoTratamientos.findById(
      Number(idTratamiento),
    )) as any;
    if (!profesional || !tratamiento) {
      return res
        .status(400)
        .json({ mensaje: "El profesional o el tratamiento no existe" });
    }
    if (profesional.idEspecialidad !== tratamiento.idEspecialidad) {
      return res.status(400).json({
        mensaje: "Ese profesional no realiza ese tratamiento",
      });
    }
    if (!(await profesionalAtiende(Number(idProfesional), fecha, hora))) {
      return res.status(400).json({
        mensaje: "El profesional no atiende en ese día y horario",
      });
    }

    const reservado = await repo.crearSiEstaLibre(
      fecha,
      hora,
      observaciones,
      Number(idProfesional),
      Number(idTratamiento),
      idCliente,
    );
    if (!reservado) {
      return res
        .status(409)
        .json({ mensaje: "Ese horario ya fue reservado. Elegí otro." });
    }

    res.status(201).json({ mensaje: "Turno reservado" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "No se pudo reservar el turno" });
  }
});

export default router;
