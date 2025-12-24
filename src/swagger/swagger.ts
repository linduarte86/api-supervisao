import dotenv from 'dotenv';
import { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

dotenv.config();

const port = process.env.PORT_SERVER || 3333;

const swaggerUiAny: any = swaggerUi;

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'APEL - SUPERVISÃO AP-SUP04',
    version: '1.0.0',
    description: 'Documentação da API',
  },
  servers: [{ url: `http://localhost:${port}` }],
};

const isDevProd = process.env.MODO_DEV_PROD === 'production';
const swaggerOnProd = process.env.ATIVA_SWAGGER_PROD === 'true';

const options = {
  swaggerDefinition,
  apis: [isDevProd ? './dist/routes.js' : './src/routes.ts'],
};

const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express) {

  if (isDevProd && !swaggerOnProd) {
    console.log('Modo Production. Swagger desativado');
  } 
  if (isDevProd && swaggerOnProd) {
    app.use('/api-docs', swaggerUiAny.serve, swaggerUiAny.setup(swaggerSpec));
    //swaggerUiAny para resolver problema com tipagem
    console.log(`Swagger ativado em produção (Não Recomendado): http://localhost:${port}/api-docs`);
  }
  if (!isDevProd) {
    app.use('/api-docs', swaggerUiAny.serve, swaggerUiAny.setup(swaggerSpec));
    //swaggerUiAny para resolver problema com tipagem
    console.log(`Modo Development. Swagger ativado: http://localhost:${port}/api-docs`);
  }
} 
