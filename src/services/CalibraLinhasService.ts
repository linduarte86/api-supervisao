import { TcpSocketService } from './socket/TcpSocketService';

export class CalibraLinhasServices {
  static async CalibraLinhas(ip: string, porta: number, modelo: number): Promise<void> {
    const comandoM2 = Buffer.from([0xbb, 0xee, 0x81, 0x05, 0x01]);
    const comandoM3 = Buffer.from([0xbb, 0xee, 0x80, 0x05, 0x01]);

    try {
      // waitResponse = false, pois não esperamos resposta para esse comando
      switch (modelo) {
        case 2:
          await TcpSocketService.TcpSocket(ip, porta, comandoM2, true, false);
          break;
        case 3:
          await TcpSocketService.TcpSocket(ip, porta, comandoM3, true, false);
          break;

        default:
          break;
      }

    } catch (err) {
      throw new Error(`Erro ao calibrar linhas: ${(err as Error).message}`);
    }
  }
}
