import express from "express";
import cors from "cors";
import helmet from "helmet";
import { origenPermitido } from "./utils/cors";

import profesionalesRouter from "./routes/profesionales";
import tratamientosRouter from "./routes/tratamientos";
import especialidadesRouter from "./routes/especialidades";
import turnosRouter from "./routes/turnos";
import horariosRouter from "./routes/horarios";
import clientesRouter from "./routes/clientes";
import authRouter from "./routes/auth";
import { rutaNoEncontrada, manejarErrores } from "./middlewares/errores";

const app = express();

// Render pone un proxy adelante: así req.ip es la IP real del usuario.
app.set("trust proxy", 1);

// Cabeceras de seguridad (X-Content-Type-Options, Strict-Transport-Security, etc.)
app.use(helmet());

// Solo el front de Lumina (y localhost) puede llamar a la API desde el navegador.
app.use(
  cors({
    origin: (origen, listo) => listo(null, origenPermitido(origen)),
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

app.use("/profesionales", profesionalesRouter);
app.use("/tratamientos", tratamientosRouter);
app.use("/especialidades", especialidadesRouter);
app.use("/turnos", turnosRouter);
app.use("/horarios", horariosRouter);
app.use("/clientes", clientesRouter);
app.use("/auth", authRouter);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;