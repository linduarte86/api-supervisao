import { TcpSocketService } from './socket/TcpSocketService';

export class CalibraLinhasServices {
  static async CalibraLinhas(ip: string, porta: number): Promise<void> {
    const comando = Buffer.from([0xbb, 0xee, 0x81, 0x05, 0x01]);

    try {
      // waitResponse = false, pois não esperamos resposta para esse comando
      await TcpSocketService.TcpSocket(ip, porta, comando, true, false);
    } catch (err) {
      throw new Error(`Erro ao calibrar linhas: ${(err as Error).message}`);
    }
  }
}
