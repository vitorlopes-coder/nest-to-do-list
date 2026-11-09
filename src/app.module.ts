import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TarefasModule } from './tarefas/tarefas.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
  // Rastreamento distribuído, logs autocorrelacionados, métricas de requisições/jobs, telemetria
  // de erros, alarmes e muito mais — pronto para usar. Cadastre-se em https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'project-name',
    }),
  TarefasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
