import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RelationDocument = HydratedDocument<Relation>;

/** canonical edge: parent_of (src: parent -> dst: child) */
@Schema({ collection: 'relations', timestamps: true })
export class Relation {
  @Prop({ required: true }) familyId: string;

  @Prop({ type: Types.ObjectId, ref: 'Person', required: true })
  src: any; // parent

  @Prop({ type: Types.ObjectId, ref: 'Person', required: true })
  dst: any; // child

  @Prop({ enum: ['parent_of','spouse_of'], required: true })
  kind: 'parent_of'|'spouse_of';

  @Prop({ default: false }) inferred: boolean;
  @Prop() inferredRule?: string;
}
export const RelationSchema = SchemaFactory.createForClass(Relation);

// helpful indexes
RelationSchema.index({ familyId: 1, kind: 1, src: 1, dst: 1 }, { unique: true });
RelationSchema.index({ familyId: 1, dst: 1, kind: 1 });
RelationSchema.index({ familyId: 1, src: 1, kind: 1 });
