import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PersonDocument = HydratedDocument<Person>;

@Schema({ collection: 'people', timestamps: true })
export class Person {
  // keep the family grouping (single tree for now)
  @Prop({ required: true, default: 'default' })
  familyId: string;

  @Prop({ required: true })
  firstName: string;

  @Prop()
  lastName?: string;

  @Prop({ type: Number, min: 0 })
  age?: number;

  @Prop({ enum: ['male', 'female', 'other'], type: String })
  gender?: 'male' | 'female' | 'other';

  // the app user who “owns/claimed” this person (your root)
  @Prop()
  claimedBy?: string;
}

export const PersonSchema = SchemaFactory.createForClass(Person);

PersonSchema.index({ familyId: 1, claimedBy: 1 }, { unique: true, partialFilterExpression: { claimedBy: { $exists: true } } });
