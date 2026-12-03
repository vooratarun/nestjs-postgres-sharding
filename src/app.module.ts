import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { ShardsController } from './shards.controller';

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [ShardsController],
})
export class AppModule {}
