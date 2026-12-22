import "dotenv/config";
import bcrypt from "bcryptjs";
import sequelize from "../sequelize";
import { Admin } from "../models/Admin";
import { Cliente } from "../models/Clientes";

// Configura las contraseñas después de cargar el dump:
// - Si en el .env está ADMIN_PASSWORD, se la pone (hasheada) a todos los admins.
//   Así la contraseña inicial no queda escrita en el repositorio.
// - Cualquier contraseña que haya quedado en texto plano (admin o cliente)
//   se hashea. Las que ya son un hash de bcrypt no se tocan.
function esHash(contra: string) {
  return contra.startsWith("$2a$") || contra.startsWith("$2b$");
}

async function main() {
  const passwordAdmin = process.env.ADMIN_PASSWORD;

  if (passwordAdmin) {
    if (passwordAdmin.length < 6) {
      console.log("ADMIN_PASSWORD tiene que tener al menos 6 caracteres");
      await sequelize.close();
      return;
    }
    const hash = await bcrypt.hash(passwordAdmin, 10);
    await Admin.update({ contraseña: hash }, { where: {} });
    console.log("Contraseña de los admins configurada desde ADMIN_PASSWORD");
  }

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
