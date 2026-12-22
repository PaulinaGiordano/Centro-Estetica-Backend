import { Op } from "sequelize";
import sequelize from "../sequelize";
import { Turno } from "../models/Turno";
import { Cliente } from "../models/Clientes";
import { Profesional } from "../models/Profesional";
import { Tratamiento } from "../models/Tratamiento";
import { horarioOcupado } from "../utils/validaciones";

export class TurnosRepository {
  async findAll(estado?: string, fecha?: string) {
    const where: any = {};
    if (estado) {
      where.estado = estado;
    }
    if (fecha) {
      where.fecha = fecha;
    }

    return await Turno.findAll({
      where,
      attributes: [
        "idTurno",
        "fecha",
        "hora",
        "estado",
        "observaciones",
        [sequelize.col("Cliente.nombre"), "cliente"],
        [sequelize.col("Cliente.telefono"), "telefono"],
        [sequelize.col("Profesional.nombre"), "profesional"],
        [sequelize.col("Tratamiento.nombre"), "tratamiento"],
      ],
      include: [
        { model: Cliente, attributes: [], required: true },
        { model: Profesional, attributes: [], required: true },
        { model: Tratamiento, attributes: [], required: true },
      ],
      order: [
        ["fecha", "ASC"],
        ["hora", "ASC"],
      ],
      raw: true,
    });
  }

  // Reserva el turno solo si el horario sigue libre. Todo pasa dentro de una
  // transacción que bloquea al profesional: si dos personas reservan a la vez,
  // la segunda espera a que termine la primera y ve el horario ya ocupado.
  async crearSiEstaLibre(
    fecha: string,
    hora: string,
    observaciones: string,
    idProfesional: number,
    idTratamiento: number,
    idCliente: number,
  ): Promise<boolean> {
    return await sequelize.transaction(async (t) => {
      await Profesional.findByPk(idProfesional, {
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      const ocupadas = await Turno.findAll({
        attributes: ["hora"],
        where: { idProfesional, fecha, estado: { [Op.ne]: "Cancelado" } },
        raw: true,
        transaction: t,
      });
      if (horarioOcupado(ocupadas as any[], hora)) {
        return false;
      }

      await Turno.create(
        {
          estado: "Pendiente",
          fecha,
          hora,
          observaciones,
          idProfesional,
          idTratamiento,
          idCliente,
        },
        { transaction: t },
      );
      return true;
    });
  }

  async findHorasOcupadas(idProfesional: number, fecha: string) {
    const turnos = await Turno.findAll({
      attributes: ["hora"],
      where: { idProfesional, fecha, estado: { [Op.ne]: "Cancelado" } },
      raw: true,
    });
    return turnos as any[];
  }

  async borrar(id: number) {
    return await Turno.destroy({ where: { idTurno: id } });
  }

  async cambiarEstado(id: number, estado: string) {
    await Turno.update({ estado }, { where: { idTurno: id } });
  }

  async findByCliente(idCliente: number) {
    return await Turno.findAll({
      where: { idCliente },
      attributes: [
        "idTurno",
        "idProfesional",
        "fecha",
        "hora",
        "estado",
        "observaciones",
        [sequelize.col("Profesional.nombre"), "profesional"],
        [sequelize.col("Profesional.apellido"), "profesionalApellido"],
        [sequelize.col("Tratamiento.nombre"), "tratamiento"],
      ],
      include: [
        { model: Profesional, attributes: [] },
        { model: Tratamiento, attributes: [] },
      ],
      order: [
        ["fecha", "DESC"],
        ["hora", "DESC"],
      ],
      raw: true,
    });
  }

  async findById(id: number) {
    const turno = await Turno.findByPk(id, { raw: true });
    return turno as any;
  }

  // Igual que crearSiEstaLibre, pero para cambiar la fecha y la hora de un
  // turno que ya existe (sin contarse a sí mismo como ocupado).
  async reprogramarSiEstaLibre(
    id: number,
    idProfesional: number,
    fecha: string,
    hora: string,
  ): Promise<boolean> {
    return await sequelize.transaction(async (t) => {
      await Profesional.findByPk(idProfesional, {
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      const ocupadas = await Turno.findAll({
        attributes: ["hora"],
        where: {
          idProfesional,
          fecha,
          estado: { [Op.ne]: "Cancelado" },
          idTurno: { [Op.ne]: id },
        },
        raw: true,
        transaction: t,
      });
      if (horarioOcupado(ocupadas as any[], hora)) {
        return false;
      }

      await Turno.update(
        { fecha, hora, estado: "Pendiente" },
        { where: { idTurno: id }, transaction: t },
      );
      return true;
    });
  }
}
