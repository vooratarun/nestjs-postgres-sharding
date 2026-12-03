import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users/users.service';

@Controller('shards')
export class ShardsController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':userId')
  getShard(@Param('userId') userId: string) {
    return this.usersService.getShardForUser(userId);
  }
}
