import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Person, PersonDocument } from '../people/schemas/person.schema';
import { Relation, RelationDocument } from './schemas/relation.schema';

type RelationInput = 'mother'|'father'|'sister'|'brother';

@Injectable()
export class TreeService {
  constructor(
    @InjectModel(Person.name) private PersonModel: Model<PersonDocument>,
    @InjectModel(Relation.name) private RelationModel: Model<RelationDocument>,
  ) {}

  private pick(p: any) {
    return { _id: String(p._id), firstName: p.firstName, age: p.age ?? null, gender: p.gender ?? null };
  }

  private async upsertParentOf(
    familyId: string,
    parentId: string | Types.ObjectId,
    childId: string | Types.ObjectId,
    inferred: boolean,
    inferredRule: string,
  ) {
    try {
      await this.RelationModel.updateOne(
        { familyId, kind: 'parent_of', src: parentId, dst: childId },
        { $setOnInsert: { inferred, inferredRule } },
        { upsert: true },
      );
    } catch (e) {
      if (!String(e?.message).includes('E11000')) throw e;
    }
  }

  private async parentIds(familyId: string, childId: string) {
    const rels = await this.RelationModel.find({ familyId, kind: 'parent_of', dst: childId }).lean();
    return rels.map(r => String(r.src));
  }

  private async siblingIds(familyId: string, personId: string) {
    const pids = await this.parentIds(familyId, personId);
    if (!pids.length) return [];
    const sibRels = await this.RelationModel.find({
      familyId, kind: 'parent_of', src: { $in: pids }, dst: { $ne: personId },
    }).lean();
    return [...new Set(sibRels.map(r => String(r.dst)))];
  }

  private async getOrCreatePersonDoc(
    familyId: string,
    dto: { firstName: string; age?: number; gender?: string },
  ): Promise<PersonDocument> {
    const q = { familyId, firstName: dto.firstName.trim(), age: dto.age ?? null, gender: dto.gender ?? null };
    let p = await this.PersonModel.findOne(q);
    if (!p) p = await new this.PersonModel(q).save();
    return p;
  }

  async getTree(familyId: string, rootId: string) {
    const root = await this.PersonModel.findOne({ _id: rootId, familyId }).lean();
    if (!root) throw new BadRequestException('root not found');

    const parentEdges = await this.RelationModel
      .find({ familyId, kind: 'parent_of', dst: rootId })
      .populate('src')
      .lean();
    const parents = parentEdges.map(e => this.pick(e.src));

    const sibIds = await this.siblingIds(familyId, rootId);
    const siblings = await this.PersonModel.find({ _id: { $in: sibIds } }).lean();

    return { root: this.pick(root), parents, siblings: siblings.map(this.pick) };
  }

  /** Add relation + rules:
      - add parent: parent_of(parent -> root) and backfill to siblings
      - add sibling: sibling inherits all current parents of root
   */
  async addRelation(opts: {
    familyId: string;
    rootId: string;
    relation: RelationInput;
    person: { firstName: string; age?: number; gender?: string };
  }) {
    const { familyId, rootId, relation, person } = opts;

    const root = await this.PersonModel.findOne({ _id: rootId, familyId });
    if (!root) throw new BadRequestException('root person not found');

    const otherDoc = await this.getOrCreatePersonDoc(familyId, person);
    const otherId  = String(otherDoc._id);
    const rootStr  = String(root._id);
    if (otherId === rootStr) throw new BadRequestException('Cannot relate a person to themselves');

    if (relation === 'mother' || relation === 'father') {
      await this.upsertParentOf(familyId, otherId, rootStr, false, 'manual');
      const sibs = await this.siblingIds(familyId, rootStr);
      for (const s of sibs) {
        await this.upsertParentOf(familyId, otherId, s, true, 'ParentBackfillsToSiblings');
      }
    }

    if (relation === 'sister' || relation === 'brother') {
      const pids = await this.parentIds(familyId, rootStr);
      for (const pid of pids) {
        await this.upsertParentOf(familyId, pid, otherId, true, 'SiblingSharesParents');
      }
    }

    return this.getTree(familyId, rootStr);
  }
}
