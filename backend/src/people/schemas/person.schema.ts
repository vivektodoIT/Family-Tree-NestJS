import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PersonDocument = HydratedDocument<Person>;

@Schema({ timestamps: true, collection: 'people' })
export class Person {
  @Prop({ required: true, trim: true }) firstName: string;
  @Prop({ required: true, trim: true }) lastName: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Person' }], default: [] })
  parents: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Person' }], default: [] })
  spouses: Types.ObjectId[];
}
export const PersonSchema = SchemaFactory.createForClass(Person);
