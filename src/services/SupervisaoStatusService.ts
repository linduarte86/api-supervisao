import dotenv from 'dotenv';
import { TcpSocketService } from './socket/TcpSocketService';

dotenv.config();

type FalhaResposta = {
  falhasAmplificadores: string[];
  falhasLinhas: string[];
  statusReserva: string;
  statusGeral: string;
};

export class SupervisaoStatusService {
  static async verificarFalhas(
    ip: string,
    porta: number,
  ): Promise<FalhaResposta> {
    const comando = Buffer.from([0xbb, 0xee, 0x81, 0x06, 0x00, 0x00]);

    try {
      // Aguarda resposta do equipamento (waitResponse = true)
      const resposta = await TcpSocketService.TcpSocket(
        ip,
        porta,
        comando,
        process.env.ATIVA_LOGS === 'true',
        true,
      );

      if (!resposta) {
        throw new Error('Nenhuma resposta recebida do equipamento');
      }

      const respostaHex = resposta.toString('hex');
      const dados = SupervisaoStatusService.parseFalhas(respostaHex);

      return dados;
    } catch (err: unknown) {
      let mensagemErro = 'Erro desconhecido';
      if (err instanceof Error) mensagemErro = err.message;
      throw { message: mensagemErro, status: 500 };
    }
  }

  private static parseFalhas(hex: string): FalhaResposta {
    const buffer = Buffer.from(hex, 'hex');

    if (buffer.length < 15) {
      throw new Error(
        `Resposta inválida: esperado 15 bytes, recebido ${buffer.length}`,
      );
    }

    const getBits = (byte: number) => byte.toString(2).padStart(8, '0');

    const getStatusAmplificadores = (byte1: number, byte2: number) => {
      const bits = getBits(byte1) + getBits(byte2);
      const status: string[] = [];
      for (let i = 0; i < 8; i++) {
        const start = (7 - i) * 2;
        const doisBits = bits.slice(start, start + 2);

        if (doisBits === '00') status.push(`Amplificador ${i + 1}: OK`);
        else if (doisBits === '01') status.push(`Amplificador ${i + 1}: Falha`);
        else if (doisBits === '10')
          status.push(`Amplificador ${i + 1}: Nao configurado`);
        else if (doisBits === '11')
          status.push(`Amplificador ${i + 1}: Status Reservado`);
      }
      return status;
    };

    const getStatusLinhas = (byte1: number, byte2: number) => {
      const bits = getBits(byte1) + getBits(byte2);
      const status: string[] = [];
      for (let i = 0; i < 8; i++) {
        const start = (7 - i) * 2;
        const doisBits = bits.slice(start, start + 2);

        if (doisBits === '00') status.push(`Linha ${i + 1}: OK`);
        else if (doisBits === '01') status.push(`Linha ${i + 1}: Alta`);
        else if (doisBits === '10') status.push(`Linha ${i + 1}: Baixa`);
        else if (doisBits === '11')
          status.push(`Linha ${i + 1}: Falha de aterramento`);
      }
      return status;
    };

    const amplificadores = getStatusAmplificadores(buffer[10], buffer[11]);
    const linhas = getStatusLinhas(buffer[7], buffer[8]);
    const reserva = buffer[12] === 1 ? 'Falha' : 'OK';
    const statusGeral = buffer[13] === 1 ? 'Existe falhas' : 'OK';

    return {
      falhasAmplificadores: amplificadores,
      falhasLinhas: linhas,
      statusReserva: reserva,
      statusGeral: statusGeral,
    };
  }
}
