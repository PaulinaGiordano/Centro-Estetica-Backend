# Propuesta TP DSW

## Grupo

### Integrantes
- 51489 - Giordano Paulina
- 53743 - Farabollini Camila

### Repositorios
- frontend app: https://github.com/PaulinaGiordano/Centro-Estetica-Frontend
- backend app: https://github.com/PaulinaGiordano/Centro-Estetica-Backend

---

## Tema

### Descripción
Sistema de gestión para un centro de estética que permite administrar clientes, profesionales, tratamientos y sus horarios, facilitando la consulta de disponibilidad y la reserva de turnos de forma ágil y organizada.
---

## Modelo

![Modelo de dominio](docs/CentroEstetica.drawio.png)

---

## Alcance Funcional

### Alcance Mínimo

#### Regularidad

| Req | Detalle |
| :--- | :--- |
| **CRUD simple** | 1. CRUD Profesional<br>2. CRUD Tratamiento |
| **CRUD dependiente** | 1. CRUD Horario {depende de} Profesional y Tratamiento |
| **Listado + detalle** | 1. Listado de tratamientos, muestra nombre, descripción y duración => detalle CRUD Tratamiento<br>2. Listado de profesionales, muestra nombre, apellido y especialidad => detalle CRUD Profesional<br>3. Listado de turnos filtrado por fecha o profesional, muestra fecha, hora y estado => detalle muestra todos los atributos del turno y sus relaciones (cliente, profesional y tratamiento) |
| **CUU/Epic** | 1. Reservar turno para un cliente |

---

### Adicionales para Aprobación

| Req | Detalle |
| :--- | :--- |
| **CRUD** | 1. CRUD Cliente<br>2. CRUD Profesional<br>3. CRUD Tratamiento<br>4. CRUD Horarios<br>5. CRUD Turno |
| **CUU/Epic** | 1. Reservar Turno <br>2. Cancelar o reprogramar turno |

---

## Tecnologías

- Node.js + Express 5 + TypeScript (se ejecuta con `tsx`)
- Sequelize (ORM) con MySQL, base alojada en TiDB Cloud (compatible con MySQL)
- Autenticación con JWT (roles `admin` y `cliente`) y contraseñas hasheadas con bcrypt
- Tests con Vitest y Supertest

## Instalación

1. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone https://github.com/PaulinaGiordano/Centro-Estetica-Backend.git
   cd Centro-Estetica-Backend
   npm install
   ```
2. Crear la base de datos MySQL (o TiDB Cloud) y cargar el script `dump-lumina.sql` con `npx tsx src/seed.ts`, después de completar el `.env` del paso 3. El dump no trae contraseñas utilizables: los admins tienen un hash de una contraseña al azar y los clientes se registran desde la app.
3. Crear un archivo `.env` en la raíz con estas variables:
   ```
   DB_HOST=
   DB_PORT=
   DB_USER=
   DB_PASS=
   DB_NAME=
   JWT_SECRET=
   ADMIN_PASSWORD=
   ```
   `ADMIN_PASSWORD` es la contraseña que van a tener los administradores (mínimo 6 caracteres).

   Variables opcionales:
   - `CORS_ORIGINS`: páginas que pueden llamar a la API, separadas por comas. Si no se pone, se permiten `http://localhost:4200` y el front de Render.
   - `DB_SSL_CA`: ruta al certificado de la autoridad de la base, solo si el proveedor no usa una autoridad pública (TiDB Cloud no lo necesita). La conexión siempre verifica el certificado del servidor.
4. Configurar la contraseña de los administradores:
   ```bash
   npx tsx src/scripts/hashear.ts
   ```
   El script se la pone hasheada a todos los admins y, si quedó alguna contraseña en texto plano en la base, también la hashea.
5. Levantar el servidor:
   ```bash
   npm run dev
   ```
   La API queda en `http://localhost:3000`.

## Tests

```bash
npm test
```

- `tests/validaciones.test.ts`: tests unitarios de las validaciones de turnos (fecha pasada y horario ocupado).
- `tests/auth.middleware.test.ts`: tests unitarios de los middlewares de autenticación y roles.
- `tests/intentosLogin.test.ts`: tests unitarios del límite de intentos fallidos de login.
- `tests/cors.test.ts`: tests unitarios de la lista de páginas permitidas por CORS.
- `tests/integracion.test.ts`: tests de integración de la API con Supertest (rutas protegidas, login, errores en JSON, CORS y cabeceras de seguridad).

## Usuarios de prueba

| Rol | Email | Contraseña |
| :--- | :--- | :--- |
| Admin | ana.torres@lumina.com | La que se configure en `ADMIN_PASSWORD` |
| Admin | diego.ramirez@lumina.com | La que se configure en `ADMIN_PASSWORD` |
| Cliente | Se crea una cuenta desde "Registrate" en el front | - |

Las credenciales de la versión desplegada se entregan por el formulario de entrega, no se publican en el repositorio.

## Documentación de la API

Ver [docs/API.md](docs/API.md).
