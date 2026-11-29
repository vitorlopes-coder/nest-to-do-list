import { Injectable } from '@nestjs/common';
import { StatusTarefa } from './entities/tarefa.entity';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTarefaDto } from './dto/create-tarefa.dto';
import { UpdateTarefaDto } from './dto/update-tarefa.dto';

@Injectable()
export class TarefasService {
  constructor(private readonly prismaService: PrismaService) {}

  findAll(status?: StatusTarefa) {
    if (status) {
      return this.prismaService.tarefa.where({ status }).all();
    }
    return this.prismaService.tarefa.all();
  }

  findOne(id: number) {
    return this.prismaService.tarefa.where({ id }).first();
  }

  create(createTarefa: CreateTarefaDto) {
    return this.prismaService.tarefa.create(createTarefa);
  }

  update(id: number, dados: UpdateTarefaDto) {
    return this.prismaService.tarefa.where({ id }).update(dados);
  }

  remove(id: number) {
    return this.prismaService.tarefa.where({ id }).delete();
  }
}
