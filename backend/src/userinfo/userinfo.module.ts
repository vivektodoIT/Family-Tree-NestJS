import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserInfo, UserInfoSchema } from './schemas/userinfo.schema';
import { UserInfoService } from './userinfo.service';
import { UserInfoController } from './userinfo.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: UserInfo.name, schema: UserInfoSchema }])],
  providers: [UserInfoService],
  controllers: [UserInfoController],
  exports: [UserInfoService],
})
export class UserInfoModule {}
