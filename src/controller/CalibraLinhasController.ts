import { Request, Response } from 'express';
import { CalibraLinhasServices } from '../services/CalibraLinhasService';

class CalibraLinhasController {
  async handle(req: Request, res: Response) {
    const { IP, PORTA, MODELO } = req.body;

    if (!IP || !PORTA || !MODELO) {
      return res
        .status(400)
        .json({ erro: 'IP, PORTA e MODELO são obrigatórios' });
    }

    if (MODELO !== 2) {
      return res.status(400).json({ erro: 'MODELO 2 é obrigatório' });
    }

    try {
      await CalibraLinhasServices.CalibraLinhas(IP, PORTA);
      return res
        .status(200)
        .send({ mensagem: 'Linhas calibradas com sucesso!' });
    } catch (err) {
      return res.status(500).send({
        mensagem: 'Erro ao enviar comando para o equipamento',
        erro: (err as Error).message,
      });
    }
  }
}

export { CalibraLinhasController };
