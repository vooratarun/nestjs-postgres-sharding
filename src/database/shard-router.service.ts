import { Injectable } from '@nestjs/common';
import { ShardId } from './shard.config';

/**
 * Demo-only fixed four-shard routing.
 * Keep this hash algorithm identical across all application versions.
 * Changing shard count or algorithm requires a data migration.
 */
@Injectable()
export class ShardRouterService {
  getShardId(key: string): ShardId {
    const bucket = this.fnv1a(key) % 4;
    return bucket as ShardId;
  }

  private fnv1a(value: string): number {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
}
