import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RelationsController } from './relations.controller';
import { RelationsService } from './relations.service';
import { RelationType, RelationTypeSchema } from './schemas/relation-type.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: RelationType.name, schema: RelationTypeSchema }])],
  controllers: [RelationsController],
  providers: [RelationsService],
  exports: [RelationsService],
})
export class RelationsModule {}
