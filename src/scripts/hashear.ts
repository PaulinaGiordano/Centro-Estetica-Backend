import "dotenv/config";
import bcrypt from "bcryptjs";
import sequelize from "../sequelize";
import { Admin } from "../models/Admin";
import { Cliente } from "../models/Clientes";

// Hashea las contraseñas que hayan quedado en texto plano en la base
// (admins y clientes). Las que ya son un hash de bcrypt no se tocan.
function esHash(contra: string) {
  return contra.startsWith("$2a$") || contra.startsWith("$2b$");
}

async function main() {
  const admins: any[] = await Admin.findAll({ raw: true });
  for (const admin of admins) {
    if (!esHash(admin.contraseña)) {
      const hash = await bcrypt.hash(admin.contraseña, 10);
      await Admin.update({ contraseña: hash }, { where: { idAdmin: admin.idAdmin } });
      console.log("Hasheada (admin):", admin.email);
    }
  }

  const clientes: any[] = await Cliente.findAll({ raw: true });
  for (const cliente of clientes) {
    if (!esHash(cliente.contraseña)) {
      const hash = await bcrypt.hash(cliente.contraseña, 10);
      await Cliente.update(
        { contraseña: hash },
        { where: { idCliente: cliente.idCliente } },
      );
      console.log("Hasheada (cliente):", cliente.email);
    }
  }

  await sequelize.close();
}

main();
