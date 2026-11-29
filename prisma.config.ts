import { definePrismaConfig } from "prisma/config";
import { defineConfig as orm } from "@prisma/orm-sqlite/config";

export default definePrismaConfig({
  orm: orm({
    contract: "./src/prisma/contract.prisma",
    db: { connection: "file:./dev.db" },
  }),
  skills: {
    agents: ["claude", "cursor", "agents", "devin"],
  },
});
