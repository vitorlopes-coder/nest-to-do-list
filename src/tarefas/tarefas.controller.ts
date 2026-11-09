import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { StatusTarefa, Tarefa } from './entities/tarefa.entity';
import { TarefasService } from './tarefas.service';

@Controller('tarefas')
export class TarefasController {
  // Injeção de Dependência via construtor (padrão oficial do NestJS)
  constructor(private readonly tarefasService: TarefasService) {}

  @Get()
  findAll(@Query('status') status?: StatusTarefa): Tarefa[] {
    return this.tarefasService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Tarefa | undefined {
    // Nota: No Passo 3 veremos como substituir esse Number(id) pelo ParseIntPipe!
    return this.tarefasService.findOne(Number(id));
  }

  @Post()
  // Por padrão, o NestJS já retorna HTTP 201 (Created) no @Post() e 200 nos demais
  create(@Body() body: { titulo: string; descricao?: string }): Tarefa {
    return this.tarefasService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body()
    body: { titulo?: string; descricao?: string; status?: StatusTarefa },
  ): Tarefa | undefined {
    return this.tarefasService.update(Number(id), body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) // Retorna 204 No Content ao remover com sucesso
  remove(@Param('id') id: string): void {
    this.tarefasService.remove(Number(id));
  }
}
