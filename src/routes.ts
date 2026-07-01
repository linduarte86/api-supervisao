import { Router } from 'express';
import { SupervisaoStatusController } from './controller/SupervisaoStatusController';
import { CalibraLinhasController } from './controller/CalibraLinhasController';
import { LinhasOnOffController } from './controller/LinhasOnOffController';

const router = Router();

// Rotas abaixo.

/**
 * @swagger
 * /status-falhas:
 *   post:
 *     summary: Consulta o status de falhas dos amplificadores e das linhas.
 *     tags: [Supervisão]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               IP:
 *                 type: string
 *                 example: "192.168.88.209"
 *               PORTA:
 *                 type: integer
 *                 example: 2200
 *               MODELO:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Status das falhas retornado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   properties:
 *                     SUPERVISAO:
 *                       type: string
 *                       example: "MODELO 2 - AP-SUP04"
 *                     RESPOSTA:
 *                       type: object
 *                       properties:
 *                         falhasAmplificadores:
 *                           type: array
 *                           items:
 *                             type: string
 *                         falhasLinhas:
 *                           type: array
 *                           items:
 *                             type: string
 *                         statusReserva:
 *                           type: string
 *                         statusGeral:
 *                           type: string
 *                 - type: object
 *                   properties:
 *                     SUPERVISAO:
 *                       type: string
 *                       example: "MODELO 3 - AP-SUP05"
 *                     RESPOSTA:
 *                       type: object
 *                       properties:
 *                         hex:
 *                           type: array
 *                           items:
 *                             type: string
 *                         amplificadoresPrincipais:
 *                           type: array
 *                           items:
 *                             type: string
 *                         amplificadoresReservas:
 *                           type: array
 *                           items:
 *                             type: string
 *                         linhas:
 *                           type: array
 *                           items:
 *                             type: string
 *                         statusGeral:
 *                           type: string
 *             examples:
 *               sem_falhas_M2:
 *                 summary: AP-SUP04, Sem falhas
 *                 value:
 *                   SUPERVISAO: "MODELO 2 - AP-SUP04"
 *                   RESPOSTA:
 *                     falhasAmplificadores:
 *                       - "Amplificador 1: OK"
 *                       - "Amplificador 2: OK"
 *                       - "Amplificador 3: OK"
 *                       - "Amplificador 4: OK"
 *                       - "Amplificador 5: OK"
 *                       - "Amplificador 6: OK"
 *                       - "Amplificador 7: OK"
 *                       - "Amplificador 8: OK"
 *                     falhasLinhas:
 *                       - "Linha 1: OK"
 *                       - "Linha 2: OK"
 *                       - "Linha 3: OK"
 *                       - "Linha 4: OK"
 *                       - "Linha 5: OK"
 *                       - "Linha 6: OK"
 *                       - "Linha 7: OK"
 *                       - "Linha 8: OK"
 *                     statusReserva: "OK"
 *                     statusGeral: "OK"
 *               com_falhas_M2:
 *                 summary: AP-SUP04, Situações diversas
 *                 value:
 *                   SUPERVISAO: "MODELO 2 - AP-SUP04"
 *                   RESPOSTA:
 *                     falhasAmplificadores:
 *                       - "Amplificador 1: Falha"
 *                       - "Amplificador 2: Falha"
 *                       - "Amplificador 3: Falha"
 *                       - "Amplificador 4: Falha"
 *                       - "Amplificador 5: Nao configurado"
 *                       - "Amplificador 6: Nao configurado"
 *                       - "Amplificador 7: Nao configurado"
 *                       - "Amplificador 8: Nao configurado"
 *                     falhasLinhas:
 *                       - "Linha 1: Alta"
 *                       - "Linha 2: Alta"
 *                       - "Linha 3: Alta"
 *                       - "Linha 4: Alta"
 *                       - "Linha 5: Baixa"
 *                       - "Linha 6: Baixa"
 *                       - "Linha 7: Baixa"
 *                       - "Linha 8: Aterramento"
 *                     statusReserva: "Falha"
 *                     statusGeral: "Existe Falhas"
 *               sem_falhas_M3:
 *                 summary: AP-SUP05, Sem falhas
 *                 value:
 *                   SUPERVISAO: "MODELO 3 - AP-SUP05"
 *                   RESPOSTA:
 *                     hex:
 *                       - "bbeeff0b00010000000005"
 *                     amplificadoresPrincipais:
 *                       - "Amplificador 1: OK"
 *                       - "Amplificador 2: OK"
 *                       - "Amplificador 3: OK"
 *                       - "Amplificador 4: OK"
 *                     amplificadoresReservas:
 *                       - "Amplificador Reserva 1: OK"
 *                       - "Amplificador Reserva 2: OK"
 *                       - "Amplificador Reserva 3: OK"
 *                       - "Amplificador Reserva 4: OK"
 *                     linhas:
 *                       - "Linha 1: OK"
 *                       - "Linha 2: OK"
 *                       - "Linha 3: OK"
 *                       - "Linha 4: OK"
 *                     statusGeral: "OK"
 *               com_falhas_M3:
 *                 summary: AP-SUP05, Situações diversas
 *                 value:
 *                   SUPERVISAO: "MODELO 3 - AP-SUP05"
 *                   RESPOSTA:
 *                     hex:
 *                       - "bbeeff0b000100c9160105"
 *                     amplificadoresPrincipais:
 *                       - "Amplificador 1: OK"
 *                       - "Amplificador 2: falha"
 *                       - "Amplificador 3: falha"
 *                       - "Amplificador 4: OK"
 *                     amplificadoresReservas:
 *                       - "Amplificador Reserva 1: falha"
 *                       - "Amplificador Reserva 2: OK"
 *                       - "Amplificador Reserva 3: OK"
 *                       - "Amplificador Reserva 4: OK"
 *                     linhas:
 *                       - "Linha 1: Alta"
 *                       - "Linha 2: Baixa*"
 *                       - "Linha 3: OK"
 *                       - "Linha 4: Aterramento"
 *                     statusGeral: "Existe Falhas"
 *       400:
 *         description: Bad Request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               campos_obrigatorios:
 *                 summary: Campos Obrigatórios
 *                 value:
 *                   erro: "IP, PORTA e MODELO são obrigatórios"
 *               modelo_nao_suportado:
 *                 summary: Modelo não suportado
 *                 value:
 *                   erro: "MODELO n° não suportado"
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               timeout_de_conexao:
 *                 summary: Timeout de conexão com o IP do equipamento
 *                 value:
 *                   mensagem: "Erro ao enviar comando para o equipamento"
 *                   erro: "Timeout ao tentar conectar com o equipamento"
 *               erro_na_conexao:
 *                 summary: Erro na conexão com a porta do equipamento
 *                 value:
 *                   mensagem: "Erro ao enviar comando para o equipamento"
 *                   erro: "Erro na conexão: connect ECONNREFUSED IP:PORTA"
 */
router.post('/status-falhas', new SupervisaoStatusController().handle);

/**
 * @swagger
 * /calibra-linhas:
 *   post:
 *     summary: Calibra as linhas para um valor de impedância aceitável (Apenas para o modelo 2 e 3).
 *     tags: [Supervisão]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               IP:
 *                 type: string
 *                 example: "192.168.88.209"
 *               PORTA:
 *                 type: integer
 *                 example: 2200
 *               MODELO:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Linhas calibradas com sucesso!
 *         content:
 *           application/json:
 *             schema:
 *              type: object
 *              properties:
 *                mensagem:
 *                   type: string
 *                   example: "Linhas calibradas com sucesso!"
 *       400:
 *         description: Bad Request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               campos_obrigatorios:
 *                 summary: Campos Obrigatórios
 *                 value:
 *                   erro: "IP, PORTA e MODELO são obrigatórios"
 *               modelo_nao_suportado:
 *                 summary: Modelo não suportado
 *                 value:
 *                   erro: "MODELO n° não suportado"
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               timeout_de_conexao:
 *                 summary: Timeout de conexão com o IP do equipamento
 *                 value:
 *                   mensagem: "Erro ao enviar comando para o equipamento"
 *                   erro: "Erro ao calibrar linhas: Timeout ao tentar conectar com o equipamento"
 *               erro_na_conexao:
 *                  summary: Erro na conexão com a porta do equipamento
 *                  value:
 *                    mensagem: "Erro ao enviar comando para o equipamento"
 *                    erro: "Erro ao calibrar linhas: Erro na conexão: connect ECONNREFUSED IP:PORTA"
 */
router.post('/calibra-linhas', new CalibraLinhasController().handle);

/**
 * @swagger
 * /linhas-on-off:
 *   put:
 *     summary: Ativa ou Desativa as linhas da supervisão (true - Ativado, false - Desativado), (Apenas para o modelo 2).
 *     tags: [Supervisão]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               IP:
 *                 type: string
 *                 example: "192.168.88.209"
 *               PORTA:
 *                 type: integer
 *                 example: 2200
 *               MODELO:
 *                 type: integer
 *                 example: 2
 *               COMANDO:
 *                 type: object
 *                 additionalProperties:
 *                   type: boolean
 *                 example:
 *                   Linha 1: true
 *                   Linha 2: true
 *                   Linha 3: true
 *                   Linha 4: true
 *                   Linha 5: true
 *                   Linha 6: true
 *                   Linha 7: true
 *                   Linha 8: true
 *     responses:
 *       200:
 *         description: Comando enviado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: "Comando enviado com sucesso!"
 *       400:
 *         description: Bad Request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               campos_obrigatorios:
 *                 summary: Campos Obrigatórios
 *                 value:
 *                   erro: "IP, PORTA e MODELO são obrigatórios"
 *               modelo_nao_suportado:
 *                 summary: Modelo não suportado
 *                 value:
 *                   erro: "MODELO n° não suportado"
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 erro:
 *                   type: string
 *             examples:
 *               timeout_de_conexao:
 *                 summary: Timeout de conexão com o IP do equipamento
 *                 value:
 *                   mensagem: "Erro ao enviar comando para o equipamento"
 *                   erro: "Erro ao ativar/desativar linhas: Timeout ao tentar conectar com o equipamento"
 *               erro_na_conexao:
 *                  summary: Erro na conexão com a porta do equipamento
 *                  value:
 *                    mensagem: "Erro ao enviar comando para o equipamento"
 *                    erro: "Erro ao ativar/desativar linhas: Erro na conexão: connect ECONNREFUSED IP:PORTA"
 *         
 */
router.put('/linhas-on-off', new LinhasOnOffController().handle);

export { router };
