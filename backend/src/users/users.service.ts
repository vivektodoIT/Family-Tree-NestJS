import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async register(email: string, password: string) {
    email = email.trim().toLowerCase();
    if (!email || !password) throw new BadRequestException('Email and password required');

    const exists = await this.userModel.findOne({ email }).lean();
    if (exists) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userModel.create({ email, passwordHash, onboardingComplete: false });
    return { userId: user._id.toString(), email: user.email, onboardingComplete: user.onboardingComplete };
  }

  async login(email: string, password: string) {
    email = email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email });
    if (!user) throw new NotFoundException('User not found');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new BadRequestException('Invalid credentials');

    return { userId: user._id.toString(), email: user.email, onboardingComplete: user.onboardingComplete };
  }

  async setOnboardingComplete(userId: string) {
    await this.userModel.updateOne({ _id: userId }, { $set: { onboardingComplete: true } });
    const user = await this.userModel.findById(userId).lean();
    if (!user) throw new NotFoundException('User not found');
    return { userId: user._id.toString(), email: user.email, onboardingComplete: user.onboardingComplete };
  }

  async me(userId: string) {
    const user = await this.userModel.findById(userId).lean();
    if (!user) throw new NotFoundException('User not found');
    return { userId: user._id.toString(), email: user.email, onboardingComplete: user.onboardingComplete };
  }
}
