export type ShardId = 0 | 1 | 2 | 3;

export const SHARD_IDS: ShardId[] = [0, 1, 2, 3];

export function getShardConfig(id: ShardId) {
  return {
    host: process.env[`SHARD_${id}_HOST`] ?? 'localhost',
    port: Number(process.env[`SHARD_${id}_PORT`] ?? 5433 + id),
    username: process.env.DB_USER ?? 'app',
    password: process.env.DB_PASSWORD ?? 'secret',
    database: process.env.DB_NAME ?? 'dream11',
  };
}
