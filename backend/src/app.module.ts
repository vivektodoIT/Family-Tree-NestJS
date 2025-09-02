import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PeopleModule } from './people/people.module'; // keeps your existing people stuff
import { UsersModule } from './users/users.module';
import { UserInfoModule } from './userinfo/userinfo.module';
import { RelationsModule } from './relations/relations.module';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/family_tree';

@Module({
  imports: [
    MongooseModule.forRoot(MONGO_URI),
    PeopleModule,     // already in your app
    UsersModule,      // NEW
    UserInfoModule,   // NEW
    RelationsModule,  // NEW (types only; no UI yet)
  ],
})
export class AppModule {}
