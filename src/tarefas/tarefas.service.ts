import { Injectable } from '@nestjs/common';
import { StatusTarefa, Tarefa } from './entities/tarefa.entity';

@Injectable()
export class TarefasService {
  private tarefas: Tarefa[] = [
    {
      id: 1,
      titulo: 'Aprender a arquitetura de Módulos do NestJS',
      descricao: 'Entender a separação entre AppModule e Feature Modules',
      status: StatusTarefa.CONCLUIDA,
      criadaEm: new Date(),
    },
  ];
  private proximoId = 2;

  findAll(status?: StatusTarefa): Tarefa[] {
    if (status) {
      return this.tarefas.filter((tarefa) => tarefa.status === status);
    }
    return this.tarefas;
  }

  findOne(id: number): Tarefa | undefined {
    return this.tarefas.find((tarefa) => tarefa.id === id);
  }

  create(dados: { titulo: string; descricao?: string }): Tarefa {
    const novaTarefa: Tarefa = {
      id: this.proximoId++,
      titulo: dados.titulo,
      descricao: dados.descricao,
      status: StatusTarefa.PENDENTE,
      criadaEm: new Date(),
    };
    this.tarefas.push(novaTarefa);
    return novaTarefa;
  }

  update(
    id: number,
    dados: { titulo?: string; descricao?: string; status?: StatusTarefa },
  ): Tarefa | undefined {
    const tarefa = this.findOne(id);
    if (!tarefa) {
      return undefined;
    }

    Object.assign(tarefa, dados);
    return tarefa;
  }

  remove(id: number): boolean {
    const indice = this.tarefas.findIndex((tarefa) => tarefa.id === id);
    if (indice === -1) {
      return false;
    }
    this.tarefas.splice(indice, 1);
    return true;
  }
}
