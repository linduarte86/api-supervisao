import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import 'express-async-errors';
import cors from 'cors';

import { setupSwagger } from './swagger/swagger';
import { router } from './routes';

const app = express();
app.use(express.json());
app.use(cors());
dotenv.config();
setupSwagger(app);

app.use(router);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof Error) {
    return res.status(400).json({
      error: err.message,
    });
  }

  return res.status(500).json({
    status: 'error',
    message: 'Internal Server Error',
  });
});

const port: number = Number(process.env.PORT_SERVER) || 3333;

app.listen(port, '0.0.0.0', () => {
  console.log(`Servidor online na porta ${port}`);
});
