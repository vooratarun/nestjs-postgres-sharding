import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { getShardConfig, SHARD_IDS, ShardId } from './shard.config';
import { User } from '../users/user.entity';

@Injectable()
export class ShardConnectionService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ShardConnectionService.name);
  private readonly connections = new Map<ShardId, DataSource>();

  async onModuleInit() {
    for (const shardId of SHARD_IDS) {
      const config = getShardConfig(shardId);
      const dataSource = new DataSource({
        type: 'postgres',
        ...config,
        entities: [User],
        synchronize: false,
        logging: false,
        extra: {
          max: Number(process.env.DB_POOL_MAX ?? 10),
          min: 1,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 5_000,
        },
      });

      await dataSource.initialize();
      this.connections.set(shardId, dataSource);
      this.logger.log(`Connected to PostgreSQL shard ${shardId}`);
    }
  }

  getConnection(shardId: ShardId): DataSource {
    const connection = this.connections.get(shardId);
    if (!connection?.isInitialized) {
      throw new ServiceUnavailableException(`PostgreSQL shard ${shardId} is unavailable`);
    }
    return connection;
  }

  async onModuleDestroy() {
    await Promise.all(
      [...this.connections.values()].map(async (connection) => {
        if (connection.isInitialized) await connection.destroy();
      }),
    );
  }
}
