import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { TreeService } from './tree.service';

@Controller('tree')
export class TreeController {
  constructor(private readonly tree: TreeService) {}

  @Get()
  getTree(@Query('rootId') rootId: string, @Query('familyId') familyId = 'default') {
    return this.tree.getTree(familyId, rootId);
  }

  @Post('add-relation')
  addRelation(@Body() body: {
    rootId: string;
    relation: 'mother'|'father'|'sister'|'brother';
    person: { firstName: string; age?: number; gender?: string };
    familyId?: string;
  }) {
    return this.tree.addRelation({
      familyId: body.familyId || 'default',
      rootId: body.rootId,
      relation: body.relation,
      person: body.person,
    });
  }
}
