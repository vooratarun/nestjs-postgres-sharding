import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ShardConnectionService } from '../database/shard-connection.service';
import { ShardRouterService } from '../database/shard-router.service';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    private readonly router: ShardRouterService,
    private readonly connections: ShardConnectionService,
  ) {}

  async create(email: string, name: string) {
    const id = randomUUID();
    const shardId = this.router.getShardId(id);
    const repository = this.connections.getConnection(shardId).getRepository(User);

    const user = repository.create({ id, email, name });
    const saved = await repository.save(user);
    return { ...saved, shardId };
  }

  async findOne(id: string) {
    const shardId = this.router.getShardId(id);
    const user = await this.connections
      .getConnection(shardId)
      .getRepository(User)
      .findOne({ where: { id } });

    if (!user) throw new NotFoundException('User not found');
    return { ...user, shardId };
  }

  getShardForUser(id: string) {
    return { userId: id, shardId: this.router.getShardId(id) };
  }
}
