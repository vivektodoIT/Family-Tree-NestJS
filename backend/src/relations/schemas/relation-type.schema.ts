import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RelationTypeDocument = HydratedDocument<RelationType>;

@Schema({ timestamps: true, collection: 'relation_types' })
export class RelationType {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  key: string;  // e.g. 'father', 'mother', 'brother', 'sister'
  @Prop({ required: true, trim: true })
  label: string; // e.g. 'Father'
}
export const RelationTypeSchema = SchemaFactory.createForClass(RelationType);
