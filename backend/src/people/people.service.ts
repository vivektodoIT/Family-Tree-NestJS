import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Person, PersonDocument } from './schemas/person.schema';

@Injectable()
export class PeopleService {
  constructor(@InjectModel(Person.name) private personModel: Model<PersonDocument>) {}

  // minimal create
  async create(data: { firstName: string; lastName: string }) {
    return this.personModel.create({ firstName: data.firstName, lastName: data.lastName });
  }

  // minimal read
  async findOne(id: string) {
    const p = await this.personModel.findById(id).lean();
    if (!p) throw new NotFoundException('Person not found');
    return p;
  }

  // simple text search (first or last name contains q)
async searchByName(q: string) {
  const regex = new RegExp(q, 'i'); // case-insensitive
  return this.personModel.find({
    $or: [{ firstName: regex }, { lastName: regex }],
  }).limit(20).lean();
}

// add a parent to a child (no validations yet)
async addParent(childId: string, parentId: string) {
  const [child, parent] = await Promise.all([
    this.personModel.findById(childId),
    this.personModel.findById(parentId),
  ]);
  if (!child) throw new Error('Child not found');
  if (!parent) throw new Error('Parent not found');

  const set = new Set(child.parents.map(id => id.toString()));
  set.add(parent._id.toString());
  child.parents = Array.from(set) as any;
  await child.save();
  return child.toObject();
}

// link spouses (mutual)
async addSpouse(aId: string, bId: string) {
  if (aId === bId) throw new Error('Self-spouse not allowed');

  const [a, b] = await Promise.all([
    this.personModel.findById(aId),
    this.personModel.findById(bId),
  ]);
  if (!a || !b) throw new Error('Invalid IDs');

  const sA = new Set(a.spouses.map(id => id.toString()));
  const sB = new Set(b.spouses.map(id => id.toString()));
  sA.add(b._id.toString());
  sB.add(a._id.toString());
  a.spouses = Array.from(sA) as any;
  b.spouses = Array.from(sB) as any;
  await Promise.all([a.save(), b.save()]);
  return { a: a.toObject(), b: b.toObject() };
}


}
