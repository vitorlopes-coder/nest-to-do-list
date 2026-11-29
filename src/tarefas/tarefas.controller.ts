import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTarefaDto } from './dto/create-tarefa.dto';
import { UpdateTarefaDto } from './dto/update-tarefa.dto';
import { StatusTarefa, Tarefa } from './entities/tarefa.entity';
import { TarefasService } from './tarefas.service';

@ApiTags('tarefas')
@Controller('tarefas')
export class TarefasController {
  // Injeção de Dependência via construtor (padrão oficial do NestJS)
  constructor(private readonly tarefasService: TarefasService) {}

  @Get()
  @ApiQuery({ name: 'status', enum: StatusTarefa, required: false, nullable: true })
  @ApiOkResponse({ type: [Tarefa] })
  findAll(@Query('status') status?: StatusTarefa) {
    return this.tarefasService.findAll(status);
  }

  @Get(':id')
  @ApiOkResponse({ type: Tarefa })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tarefasService.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({ type: Tarefa })
  // Por padrão, o NestJS já retorna HTTP 201 (Created) no @Post() e 200 nos demais
  create(@Body() createTarefaDto: CreateTarefaDto) {
    return this.tarefasService.create(createTarefaDto);
  }

  @Patch(':id')
  @ApiOkResponse({ type: Tarefa })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTarefaDto: UpdateTarefaDto,
  ) {
    return this.tarefasService.update(id, updateTarefaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) // Retorna 204 No Content ao remover com sucesso
  @ApiNoContentResponse({ description: 'Tarefa removida com sucesso' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.tarefasService.remove(id);
  }
}
