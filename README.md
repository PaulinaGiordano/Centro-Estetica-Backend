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
- Sequelize (ORM) con MySQL, base alojada en Aiven
- Autenticación con JWT (roles `admin` y `cliente`) y contraseñas hasheadas con bcrypt
- Tests con Vitest y Supertest

## Instalación

1. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone https://github.com/PaulinaGiordano/Centro-Estetica-Backend.git
   cd Centro-Estetica-Backend
   npm install
   ```
2. Crear la base de datos MySQL y cargar el script `dump-lumina.sql`. Las contraseñas de los usuarios de prueba ya vienen hasheadas con bcrypt. Si alguna vez quedan contraseñas en texto plano en la base, se pueden hashear con `npx tsx src/scripts/hashear.ts`.
3. Crear un archivo `.env` en la raíz con estas variables:
   ```
   DB_HOST=
   DB_PORT=
   DB_USER=
   DB_PASS=
   DB_NAME=
   JWT_SECRET=
   ```
4. Levantar el servidor:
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
- `tests/integracion.test.ts`: tests de integración de la API con Supertest (rutas protegidas, login y errores en JSON).

## Usuarios de prueba

| Rol | Email | Contraseña |
| :--- | :--- | :--- |
| Admin | ana.torres@lumina.com | 123456 |
| Admin | diego.ramirez@lumina.com | 123456 |
| Cliente | Se crea una cuenta desde "Registrate" en el front | - |

## Documentación de la API

Ver [docs/API.md](docs/API.md).
