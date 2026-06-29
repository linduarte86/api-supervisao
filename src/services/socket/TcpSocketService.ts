import net from 'net';

export class TcpSocketService {
  /**
   * Envia comando TCP para o equipamento, opcionalmente aguardando resposta.
   * @param ip IP do equipamento
   * @param porta Porta TCP
   * @param cmd Buffer com o comando
   * @param debug Exibe logs de debug
   * @param waitResponse Indica se deve aguardar resposta antes de resolver
   * @returns Buffer da resposta, ou null se não esperar resposta
   */
  static TcpSocket(
    ip: string,
    porta: number,
    cmd: Buffer,
    debug: boolean = false,
    waitResponse: boolean = false,
    expectedLength = 15, // padrão continua sendo 15
  ): Promise<Buffer | null> {
    return new Promise((resolve, reject) => {
      const socket = new net.Socket();
      const CONNECT_TIMEOUT_MS = 5000;
      const RESPONSE_WAIT_MS = 1000;
      let handled = false;
      let response = Buffer.alloc(0);

      let responseTimer: NodeJS.Timeout | null = null;

      const safeReject = (err: Error) => {
        if (!handled) {
          handled = true;
          if (responseTimer) clearTimeout(responseTimer);
          socket.destroy();
          if (debug) console.error('Erro:', err.message);
          reject(err);
        }
      };

      const safeResolve = (data: Buffer | null) => {
        if (!handled) {
          handled = true;
          if (responseTimer) clearTimeout(responseTimer);
          socket.end();
          if (debug)
            console.log(
              'Resposta recebida:',
              data?.toString('hex') ?? '[nenhuma resposta]',
            );
          resolve(data);
        }
      };

      socket.setTimeout(CONNECT_TIMEOUT_MS);

      socket.connect(porta, ip, () => {
        if (debug) console.log('Conectado ao equipamento');

        socket.write(cmd, () => {
          if (debug) console.log(`Comando enviado: ${cmd.toString('hex')}`);

          if (!waitResponse) {
            // Comando que não espera resposta: resolve imediatamente
            safeResolve(null);
          } else {
            // Comando que espera resposta: aguarda até timeout
            responseTimer = setTimeout(() => {
              if (response.length > 0) {
                safeResolve(response);
              } else {
                safeReject(
                  new Error('Nenhuma resposta recebida do equipamento'),
                );
              }
            }, RESPONSE_WAIT_MS);
          }
        });
      });

      socket.on('data', (data) => {
        response = Buffer.concat([response, data]);

        // Se já recebeu o tamanho esperado, resolve já
        if (response.length >= expectedLength) {
          safeResolve(response);
        }
      });

      socket.on('error', (err) =>
        safeReject(new Error(`Erro na conexão: ${err.message}`)),
      );
      socket.on('timeout', () =>
        safeReject(new Error('Timeout ao tentar conectar com o equipamento')),
      );
      socket.on('close', () =>{
        if(debug) console.log('Equipamento desconectado.');
      })
    });
  }
}
