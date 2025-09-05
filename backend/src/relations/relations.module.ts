import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RelationsController } from './relations.controller';
import { RelationsService } from './relations.service';
import { RelationType, RelationTypeSchema } from './schemas/relation-type.schema';
import { Relation, RelationSchema } from './schemas/relation.schema';
import { Person, PersonSchema } from '../people/schemas/person.schema';
import { TreeController } from './tree.controller';
import { TreeService } from './tree.service';

@Module({
  imports: [MongooseModule.forFeature([
    { name: RelationType.name, schema: RelationTypeSchema },
    { name: Relation.name, schema: RelationSchema },
    { name: Person.name,   schema: PersonSchema },
  ]),
],
  controllers: [RelationsController, TreeController],
  providers: [RelationsService, TreeService],
  exports: [RelationsService,MongooseModule],
})
export class RelationsModule {}

// (You may also keep relation-type here if you need it)
