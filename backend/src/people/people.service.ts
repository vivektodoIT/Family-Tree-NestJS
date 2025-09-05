// src/people/people.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Person, PersonDocument } from './schemas/person.schema';
import { UserInfo, UserInfoDocument } from '../userinfo/schemas/userinfo.schema';

@Injectable()
export class PeopleService {
  constructor(
    @InjectModel(Person.name) private readonly PersonModel: Model<PersonDocument>,
    @InjectModel(UserInfo.name) private readonly UserInfoModel: Model<UserInfoDocument>,
  ) {}

  /**
   * Ensure the logged-in user has exactly one root Person.
   * If missing, seed it from UserInfo (first-time profile) or sensible defaults.
   */
  async ensureRootForUser(userId: string) {
    if (!userId) throw new BadRequestException('userId required');

    // 1) Do we already have a root?
    let root = await this.PersonModel.findOne({
      familyId: 'default',
      claimedBy: userId,
    });

    if (root) return root;

    // 2) Seed new root from UserInfo if available
    const ui = await this.UserInfoModel.findOne({ userId }).lean();

    const seed: Partial<Person> = {
      familyId: 'default',
      claimedBy: userId,
      firstName: ui?.firstName || 'You',
      lastName: ui?.lastName ?? undefined,
      age: ui?.age ?? undefined,
      gender: ui?.gender ?? undefined,
    };

    try {
      root = await this.PersonModel.create(seed);
    } catch (err) {
      // If two requests race, read the one that just got created
      root = await this.PersonModel.findOne({
        familyId: 'default',
        claimedBy: userId,
      });
    }

    return root!;
  }
}
