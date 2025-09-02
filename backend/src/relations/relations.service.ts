import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RelationType, RelationTypeDocument } from './schemas/relation-type.schema';

@Injectable()
export class RelationsService {
  constructor(@InjectModel(RelationType.name) private rtModel: Model<RelationTypeDocument>) {}

  async addType(key: string, label: string) {
    key = key.trim().toLowerCase();
    const exists = await this.rtModel.findOne({ key }).lean();
    if (exists) throw new BadRequestException('Relation type already exists');
    return this.rtModel.create({ key, label });
  }

  async list() {
    return this.rtModel.find().sort({ label: 1 }).lean();
  }
}
