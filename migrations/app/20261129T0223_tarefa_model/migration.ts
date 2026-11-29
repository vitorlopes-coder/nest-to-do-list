#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/35c1105567bf3077d833d56c4070dcb1d06893ff02de3218822fe2a7cecdd169/contract';
import endContract from '../../snapshots/35c1105567bf3077d833d56c4070dcb1d06893ff02de3218822fe2a7cecdd169/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f8d8c5b3f3095b61b9a891318681d9d0067a63cfcf60acc1ce08d0b8db2608ea/contract';
import startContract from '../../snapshots/f8d8c5b3f3095b61b9a891318681d9d0067a63cfcf60acc1ce08d0b8db2608ea/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, sql } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'Tarefa',
        columns: [
          col('criadaEm', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('descricao', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('status', 'TEXT', {
            notNull: true,
            default: lit('PENDENTE'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('titulo', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
      }),
      this.dropTable({ table: 'Todo' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
