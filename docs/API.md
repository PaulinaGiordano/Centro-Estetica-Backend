# Documentación de la API - Lumina Studio

URL base (local): `http://localhost:3000`

## Autenticación

Las rutas protegidas necesitan el token que devuelve el login, en el header:

```
Authorization: Bearer <token>
```

El token dura 2 horas e incluye el rol del usuario (`admin` o `cliente`).

| Código | Significado |
| :--- | :--- |
| 400 | Faltan datos o los datos no son válidos |
| 401 | No hay token, o está vencido o es inválido |
| 403 | El rol no tiene permiso para esa ruta |
| 404 | No se encontró el recurso |
| 409 | Conflicto (email repetido, horario ocupado, registro con turnos, turno cancelado) |
| 429 | Demasiados intentos fallidos de login (se bloquea 15 minutos) |
| 500 | Error del servidor |

Todas las respuestas de error tienen la forma `{ "mensaje": "..." }`.

Acceso: **Público** = sin token, **Admin** = token de admin, **Cliente** = token de cliente.

## Auth

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/auth/login` | Público | `{ email, contra }` | `{ token, usuario }` (usuario incluye `rol`) / 401 / 429 después de 5 intentos fallidos |
| POST | `/auth/registro` | Público | `{ nombre, apellido, email, telefono, contra }` (contra de 6 caracteres como mínimo) | 201 Cuenta creada / 409 email ya registrado (como cliente o como admin) |

## Especialidades

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/especialidades` | Público | - | Lista de especialidades |

## Tratamientos

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/tratamientos` | Público | - | Lista de tratamientos con su especialidad |
| GET | `/tratamientos/:id` | Público | - | Un tratamiento / 404 |
| POST | `/tratamientos` | Admin | `{ nombre, descripcion, duracion, idEspecialidad }` | 201 Tratamiento creado |
| PUT | `/tratamientos/:id` | Admin | `{ nombre, descripcion, duracion, idEspecialidad }` | Tratamiento modificado / 404 |
| DELETE | `/tratamientos/:id` | Admin | - | Tratamiento eliminado / 404 / 409 si tiene turnos |

## Profesionales

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/profesionales` | Público | - | Lista de profesionales con su especialidad |
| GET | `/profesionales/:id` | Público | - | Un profesional / 404 |
| GET | `/profesionales/tratamiento/:id` | Público | - | Profesionales que hacen ese tratamiento |
| GET | `/profesionales/:id/horarios/:fecha` | Público | - | Horas disponibles del profesional ese día (`fecha` = AAAA-MM-DD) |
| POST | `/profesionales` | Admin | `{ nombre, apellido, imagen, idEspecialidad }` | 201 Profesional creado |
| PUT | `/profesionales/:id` | Admin | `{ nombre, apellido, imagen, idEspecialidad }` | Profesional modificado / 404 |
| DELETE | `/profesionales/:id` | Admin | - | Profesional eliminado / 404 / 409 si tiene turnos |

## Horarios

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/horarios/profesional/:id` | Admin | - | Horarios de un profesional |
| GET | `/horarios/:id` | Admin | - | Un horario / 404 |
| POST | `/horarios` | Admin | `{ idProfesional, dia_semana, hora_inicio, hora_fin }` | 201 Horario creado / 400 si `hora_inicio` no es menor que `hora_fin` |
| PUT | `/horarios/:id` | Admin | `{ dia_semana, hora_inicio, hora_fin }` | Horario modificado / 404 |
| DELETE | `/horarios/:id` | Admin | - | Horario eliminado |

`dia_semana` puede ser Lunes, Martes, Miércoles, Jueves o Viernes.

## Clientes

| Método | Ruta | Acceso | Body | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/clientes` | Admin | - | Lista de clientes (sin contraseña) |
| GET | `/clientes/:id` | Admin | - | Un cliente / 404 |
| POST | `/clientes` | Admin | `{ nombre, apellido, email, telefono, contra }` | 201 Cliente creado / 409 email repetido |
| PUT | `/clientes/:id` | Admin | `{ nombre, apellido, email, telefono }` | Cliente modificado / 404 / 409 email repetido |
| DELETE | `/clientes/:id` | Admin | - | Cliente eliminado / 404 / 409 si tiene turnos |

## Turnos

| Método | Ruta | Acceso | Body / Query | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/turnos` | Cliente | `{ fecha, hora, idProfesional, idTratamiento, observaciones? }` | 201 Turno reservado / 400 fecha pasada, profesional que no atiende ese día y hora o que no hace ese tratamiento / 409 horario ocupado |
| GET | `/turnos/mios` | Cliente | - | Turnos del cliente logueado |
| PUT | `/turnos/mios/:id/cancelar` | Cliente | - | Turno cancelado / 400 si ya estaba cancelado |
| PUT | `/turnos/mios/:id/reprogramar` | Cliente | `{ fecha, hora }` | Turno reprogramado (vuelve a Pendiente) / 400 / 409 |
| GET | `/turnos` | Admin | Query opcional: `?estado=...&fecha=AAAA-MM-DD` | Lista de turnos con cliente, profesional y tratamiento |
| PUT | `/turnos/:id` | Admin | `{ estado }` (Pendiente, Confirmado o Cancelado) | Estado modificado / 400 estado inválido / 404 / 409 si el turno estaba cancelado |
| DELETE | `/turnos/:id` | Admin | - | Turno eliminado / 404 |

Un cliente solo puede ver, cancelar o reprogramar sus propios turnos: el id del cliente se toma del token.

La reserva y la reprogramación se hacen dentro de una transacción que bloquea al profesional, así dos personas no pueden quedarse con el mismo horario aunque reserven al mismo tiempo.
