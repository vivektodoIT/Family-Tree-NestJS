import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserInfoDocument = HydratedDocument<UserInfo>;

@Schema({ timestamps: true, collection: 'userinfos' })
export class UserInfo {
  @Prop({ type: Types.ObjectId, required: true, unique: true })
  userId: Types.ObjectId; // 1:1 with users._id

  @Prop({ required: true, trim: true })
  firstName: string;

  @Prop({ required: true, trim: true })
  lastName: string;

  @Prop({ type: Number, min: 0, max: 130, required: false })
  age?: number;

  @Prop({ type: String, enum: ['male', 'female', 'other'], required: true })
  gender: 'male' | 'female' | 'other';
}

export const UserInfoSchema = SchemaFactory.createForClass(UserInfo);
