import dotenv from 'dotenv';
import { TcpSocketService } from './socket/TcpSocketService';

dotenv.config();

type FalhaResposta = {
  hex: string[];
  amplificadoresPrincipais: string[];
  amplificadoresReserva: string[];
  linhas: string[];
  statusGeral: string;
};

export class SupervisaoStatusServiceM3 {
  static async verificarFalhas(
    ip: string,
    porta: number,
  ): Promise<FalhaResposta> {
    const comando = Buffer.from([0xbb, 0xee, 0x80, 0x06, 0x00, 0x00]);

    try {
      // Aguarda resposta do equipamento (waitResponse = true)
      const resposta = await TcpSocketService.TcpSocket(
        ip,
        porta,
        comando,
        process.env.ATIVA_LOGS === 'true',
        true,
        11, // Espera 11 bytes de resposta
      );

      if (!resposta) {
        throw new Error('Nenhuma resposta recebida do equipamento');
      }

      const respostaHex = resposta.toString('hex');
      const dados = SupervisaoStatusServiceM3.parseFalhas(respostaHex);

      return dados;
    } catch (err: unknown) {
      let mensagemErro = 'Erro desconhecido';
      if (err instanceof Error) mensagemErro = err.message;
      throw { message: mensagemErro, status: 500 };
    }
  }

  private static getStatusAmplificadores(byte: number) {

    const bits = byte.toString(2).padStart(8, '0');

    const principais: string[] = [];
    const reservas: string[] = [];

    // bits 3..0 = principais
    for (let i = 0; i < 4; i++) {

      const bit = bits[7 - i];

      principais.push(
        `Amplificador ${i + 1}: ${bit === '1' ? 'Falha' : 'OK'
        }`,
      );
    }

    // bits 7..4 = reservas
    for (let i = 0; i < 4; i++) {

      const bit = bits[3 - i];

      reservas.push(
        `Amplificador Reserva ${i + 1}: ${bit === '1' ? 'Falha' : 'OK'
        }`,
      );
    }

    return {
      principais,
      reservas,
    };
  }

  private static getStatusLinhas(byte: number): string[] {
    const bits = byte.toString(2).padStart(8, '0');

    const status: string[] = [];

    for (let i = 0; i < 4; i++) {

      const start = (3 - i) * 2;
      const valor = bits.slice(start, start + 2);

      switch (valor) {

        case '00':
          status.push(`Linha ${i + 1}: OK`);
          break;

        case '01':
          status.push(`Linha ${i + 1}: Alta`);
          break;

        case '10':
          status.push(`Linha ${i + 1}: Baixa`);
          break;

        case '11':
          status.push(`Linha ${i + 1}: Aterramento`);
          break;
      }
    }

    return status;
  }

  private static parseFalhas(hex: string): FalhaResposta {

    const buffer = Buffer.from(hex, 'hex');

    if (buffer.length < 11) {

      throw new Error(
        `Resposta inválida. Recebido ${buffer.length} bytes`,
      );
    }

    const linhas =
      this.getStatusLinhas(buffer[7]);

    const amplificadores =
      this.getStatusAmplificadores(buffer[8]);

    const statusGeral =
      (buffer[9] & 0x01) === 1
        ? 'Existe Falhas'
        : 'OK';

    return {
      hex: [hex],
      amplificadoresPrincipais:
        amplificadores.principais,

      amplificadoresReserva:
        amplificadores.reservas,

      linhas,

      statusGeral,

    };
  }
}
