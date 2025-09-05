import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PeopleController } from './people.controller';
import { PeopleService } from './people.service';
import { Person, PersonSchema } from './schemas/person.schema';
import { Relation, RelationSchema } from '../relations/schemas/relation.schema';
import { UserInfo, UserInfoSchema } from '../userinfo/schemas/userinfo.schema';

@Module({
  imports: [MongooseModule.forFeature([
    { name: Person.name, schema: PersonSchema },
    { name: Relation.name, schema: RelationSchema },
    { name: UserInfo.name, schema: UserInfoSchema },
  ]),
],
  controllers: [PeopleController],
  providers: [PeopleService],
  exports: [PeopleService],   // <-- expose the models to other modules
})
export class PeopleModule {}
