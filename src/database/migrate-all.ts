import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { getShardConfig, SHARD_IDS } from './shard.config';
import { CreateUsers1710000000000 } from './migrations/1710000000000-CreateUsers';

async function migrateAllShards() {
  for (const shardId of SHARD_IDS) {
    const dataSource = new DataSource({
      type: 'postgres',
      ...getShardConfig(shardId),
      entities: [],
      migrations: [CreateUsers1710000000000],
      migrationsTableName: 'typeorm_migrations',
      synchronize: false,
    });

    try {
      console.log(`Running migrations on shard ${shardId}...`);
      await dataSource.initialize();
      await dataSource.runMigrations({ transaction: 'all' });
      console.log(`Shard ${shardId}: migrations complete`);
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
    }
  }
}

migrateAllShards().catch((error) => {
  console.error('Migration run failed. Check completed shards before retrying.', error);
  process.exitCode = 1;
});
