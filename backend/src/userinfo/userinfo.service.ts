import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserInfo, UserInfoDocument } from './schemas/userinfo.schema';

@Injectable()
export class UserInfoService {
  constructor(@InjectModel(UserInfo.name) private infoModel: Model<UserInfoDocument>) {}

  async createOnce(input: {
    userId: string;
    firstName: string; lastName: string; age?: number | null; gender: 'male'|'female'|'other';
  }) {
    const userId = new Types.ObjectId(input.userId);
    const existing = await this.infoModel.findOne({ userId }).lean();
    if (existing) throw new BadRequestException('User info already submitted');

    const doc = await this.infoModel.create({
      userId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      age: input.age ?? null,
      gender: input.gender,
    });
    return doc.toObject();
  }

  async getByUser(userId: string) {
    const doc = await this.infoModel.findOne({ userId: new Types.ObjectId(userId) }).lean();
    if (!doc) throw new NotFoundException('User info not found');
    return doc;
  }

  async exists(userId: string) {
    const count = await this.infoModel.countDocuments({ userId: new Types.ObjectId(userId) });
    return { exists: count > 0 };
  }
}
