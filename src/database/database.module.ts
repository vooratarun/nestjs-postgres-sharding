import { Global, Module } from '@nestjs/common';
import { ShardRouterService } from './shard-router.service';
import { ShardConnectionService } from './shard-connection.service';

@Global()
@Module({
  providers: [ShardRouterService, ShardConnectionService],
  exports: [ShardRouterService, ShardConnectionService],
})
export class DatabaseModule {}
