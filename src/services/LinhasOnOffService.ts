import { TcpSocketService } from './socket/TcpSocketService';

export class LinhasOnOffService {
  static async AtivaDesativaLinhas(
    ip: string,
    porta: number,
    comando: { [linha: string]: boolean },
  ): Promise<void> {
    try {
      const byte = LinhasOnOffService.gerarByteDasLinhas(comando);
      const bufferComando = Buffer.from([0xbb, 0xee, 0x81, 0x06, 0x02, byte]);

      await TcpSocketService.TcpSocket(
        ip,
        Number(porta),
        bufferComando,
        true,
        false,
      );
    } catch (err) {
      throw new Error(
        `Erro ao ativar/desativar linhas: ${(err as Error).message}`,
      );
    }
  }

  private static gerarByteDasLinhas(comando: {
    [linha: string]: boolean;
  }): number {
    let byte = 0;

    for (let i = 1; i <= 8; i++) {
      const chave = `Linha ${i}`;
      if (comando[chave]) {
        byte |= 1 << (i - 1); // Seta o bit correspondente
      }
    }

    return byte;
  }
}
