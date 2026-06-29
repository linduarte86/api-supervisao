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

    if (MODELO == 1 || MODELO > 3) {
      return res.status(400).json({ erro: 'MODELO 2 AP-SUP04 ou 3 AP-SUP05 é obrigatório' });
    }

    try {
      await CalibraLinhasServices.CalibraLinhas(IP, PORTA, MODELO);
      if (MODELO == 2) {
        return res
        .status(200)
        .send({ mensagem: `Comando de calibração enviado para o modelo ${MODELO} AP-SUP04`});
      }
       if (MODELO == 3) {
        return res
        .status(200)
        .send({ mensagem: `Comando de calibração enviado para o modelo ${MODELO} AP-SUP05`});
      }
    } catch (err) { 
      return res.status(500).send({
        mensagem: 'Erro ao enviar comando para o equipamento',
        erro: (err as Error).message,
      });
    }
  }
}

export { CalibraLinhasController };
