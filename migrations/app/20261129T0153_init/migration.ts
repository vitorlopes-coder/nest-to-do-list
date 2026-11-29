#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/f8d8c5b3f3095b61b9a891318681d9d0067a63cfcf60acc1ce08d0b8db2608ea/contract';
import endContract from '../../snapshots/f8d8c5b3f3095b61b9a891318681d9d0067a63cfcf60acc1ce08d0b8db2608ea/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, sql } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'Todo',
        columns: [
          col('completed', 'INTEGER', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'sqlite/boolean@1' },
          }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('title', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('updatedAt', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
        ],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
