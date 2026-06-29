import { Request, Response } from 'express';
import { SupervisaoStatusService } from '../services/SupervisaoStatusService';
import { SupervisaoStatusServiceM3 } from '../services/SupervisaoStatusServiceM3';

class SupervisaoStatusController {
  async handle(req: Request, res: Response) {
    const { IP, PORTA, MODELO } = req.body;

    if (!IP || !PORTA || !MODELO) {
      return res
        .status(400)
        .json({ erro: 'IP, PORTA e MODELO são obrigatórios' });
    }

    try {
      switch (MODELO) {
        case 1:
          return res.json('MODELO 1, AP-SUP02E NÃO DISPONÍVEL');

        case 2:
          const respostaM2 = await SupervisaoStatusService.verificarFalhas(
            IP,
            PORTA,
          );
          return res.json({
            SUPERVISAO: `MODELO ${MODELO} - AP-SUP04`,
            RESPOSTA: respostaM2,
          });

        case 3:
          const respostaM3 = await SupervisaoStatusServiceM3.verificarFalhas(
            IP,
            PORTA,
          );
          return res.json({
            SUPERVISAO: `MODELO ${MODELO} - AP-SUP05`,
            RESPOSTA: respostaM3,
          });
        default:
          return res
            .status(400)
            .json({ erro: `MODELO ${MODELO} não suportado` });
      }
    } catch (err) {
      return res.status(500).send({
        mensagem: 'Erro ao enviar comando para o equipamento',
        erro: (err as Error).message,
      });
    }
  }
}

export { SupervisaoStatusController };
