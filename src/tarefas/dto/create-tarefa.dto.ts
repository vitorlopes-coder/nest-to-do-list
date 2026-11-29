import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StatusTarefa } from '../entities/tarefa.entity';

export class CreateTarefaDto {
  @ApiProperty({
    description: 'Título da tarefa',
    example: 'Estudar NestJS com Prisma',
  })
  titulo: string;

  @ApiPropertyOptional({
    description: 'Descrição detalhada da tarefa',
    example: 'Configurar Prisma 8 com SQLite',
  })
  descricao?: string;

  @ApiPropertyOptional({
    description: 'Status atual da tarefa',
    enum: StatusTarefa,
    default: StatusTarefa.PENDENTE,
    example: StatusTarefa.PENDENTE,
  })
  status?: StatusTarefa;
}
