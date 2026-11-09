export enum StatusTarefa {
  PENDENTE = 'PENDENTE',
  EM_ANDAMENTO = 'EM_ANDAMENTO',
  CONCLUIDA = 'CONCLUIDA',
}

export class Tarefa {
  id: number;
  titulo: string;
  descricao?: string;
  status: StatusTarefa = StatusTarefa.PENDENTE;
  criadaEm: Date;
}
