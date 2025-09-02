import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UserInfoService } from './userinfo.service';

@Controller('userinfo')
export class UserInfoController {
  constructor(private readonly svc: UserInfoService) {}

  @Post()
  create(@Body() body: {
    userId: string; firstName: string; lastName: string; age?: number | null; gender: 'male'|'female'|'other';
  }) {
    return this.svc.createOnce(body);
  }

  @Get(':userId')
  get(@Param('userId') userId: string) {
    return this.svc.getByUser(userId);
  }

  @Get(':userId/exists')
  exists(@Param('userId') userId: string) {
    return this.svc.exists(userId);
  }
}
