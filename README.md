# NestJS + PostgreSQL application-level sharding

A runnable starter project demonstrating four PostgreSQL databases, NestJS shard routing, one TypeORM connection pool per shard, and migrations applied across all shards.

## Requirements

- Node.js 20+
- Docker and Docker Compose
- npm

## Run locally

```bash
cp .env.example .env
docker compose up -d
npm install
npm run start:dev
```

The API listens on `http://localhost:3000`.

## API examples

Create a user (the server generates the UUID and routes it to a shard):

```bash
curl -X POST http://localhost:3000/users \
  -H 'content-type: application/json' \
  -d '{"email":"tarun@example.com","name":"Tarun"}'
```

Get a user:

```bash
curl http://localhost:3000/users/<user-uuid>
```

Get the shard assignment:

```bash
curl http://localhost:3000/shards/<user-uuid>
```

## Run migrations on all four shards

```bash
npm run migration:run
```

The migration runner executes sequentially and stops if a shard migration fails. Review migration state on every shard before retrying.

## Project layout

- `src/database/shard-router.service.ts`: stable hash routing for the fixed four-shard demo.
- `src/database/shard-connection.service.ts`: creates and owns one TypeORM DataSource/pool per shard.
- `src/database/migrations`: schema migrations.
- `src/database/migrate-all.ts`: migration runner across all shards.
- `src/users`: example create/read API.

## Important production caveats

1. **Fixed shard count:** This demo uses `hash(userId) % 4`. Changing the shard count remaps many users. Do not add a fifth shard by simply changing `4` to `5`.
2. **Virtual buckets:** For production, store a versioned virtual-bucket-to-shard map in durable metadata and cache it in app instances. Moving buckets requires copying data, capturing concurrent writes (CDC or an equivalent change log), catching up, fencing/cutting over writes, and verifying the destination.
3. **Global uniqueness:** A unique constraint on each shard is only shard-local. Use a central identity/uniqueness service or another globally coordinated reservation mechanism for globally unique email addresses.
4. **Cross-shard transactions:** A normal PostgreSQL transaction covers one database only. Use an outbox/Saga workflow for cross-shard business operations.
5. **Pool sizing:** `DB_POOL_MAX` is per NestJS process per shard. With four shards and ten connections per shard, one app replica can open up to 40 connections. Multiply by replicas and workers when sizing PostgreSQL.
6. **Migrations:** Use expand-and-contract migrations, test against all shards, and coordinate deployment with a lock/maintenance process. `synchronize` is disabled.
7. **Secrets and networking:** The included credentials are for local development only. Use secrets management and private networking in production.
8. **Replicas and failover:** This starter does not configure read replicas, PgBouncer, backups, automated failover, or observability.

This is an educational starter, not a production-ready distributed database platform.
