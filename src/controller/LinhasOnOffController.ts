import { Request, Response } from 'express';
import { LinhasOnOffService } from '../services/LinhasOnOffService';

class LinhasOnOffController {
  async handle(req: Request, res: Response) {
    const { IP, PORTA, MODELO, COMANDO } = req.body;

    if (!IP || !PORTA || !MODELO || !COMANDO) {
      return res
        .status(400)
        .json({ erro: 'IP, PORTA, MODELO e COMANDO são obrigatórios' });
    }

    if (MODELO !== 2) {
      return res.status(400).json({ erro: 'MODELO 2 é obrigatório' });
    }

    try {
      await LinhasOnOffService.AtivaDesativaLinhas(IP, PORTA, COMANDO);
      return res.status(200).send({ mensagem: 'Comando enviado com sucesso!' });
    } catch (err) {
      return res.status(500).send({
        mensagem: 'Erro ao enviar comando para o equipamento',
        erro: (err as Error).message,
      });
    }
  }
}

export { LinhasOnOffController };
