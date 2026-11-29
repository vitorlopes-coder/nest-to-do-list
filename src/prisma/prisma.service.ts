import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import sqlite from '@prisma/orm-sqlite/runtime';
import { contractFromJson } from '@prisma/orm-sqlite/static';
import type { Contract } from './contract.d';
import contractJson from './contract.json';

const contract = contractFromJson<Contract>(contractJson);

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly db = sqlite({
    contract,
    path: process.env.DATABASE_PATH ?? './dev.db',
  });

  get tarefa() {
    return this.db.orm.Tarefa;
  }

  async onModuleInit() {
    await this.db.connect();
  }

  async onModuleDestroy() {
    await this.db.close();
  }
}
