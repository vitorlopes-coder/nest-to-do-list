import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum StatusTarefa {
  PENDENTE = 'PENDENTE',
  EM_ANDAMENTO = 'EM_ANDAMENTO',
  CONCLUIDA = 'CONCLUIDA',
}

export class Tarefa {
  @ApiProperty({ description: 'Identificador único da tarefa', example: 1 })
  id: number;

  @ApiProperty({
    description: 'Título da tarefa',
    example: 'Estudar NestJS com Prisma',
  })
  titulo: string;

  @ApiPropertyOptional({
    description: 'Descrição detalhada da tarefa',
    example: 'Configurar Prisma 8 com SQLite',
    nullable: true,
  })
  descricao?: string;

  @ApiProperty({
    description: 'Status atual da tarefa',
    enum: StatusTarefa,
    default: StatusTarefa.PENDENTE,
    example: StatusTarefa.PENDENTE,
  })
  status: StatusTarefa = StatusTarefa.PENDENTE;

  @ApiProperty({
    description: 'Data e hora de criação da tarefa',
    example: '2026-11-29T13:30:00.000Z',
  })
  criadaEm: Date;
}
