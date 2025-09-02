import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { PeopleService } from './people.service';

@Controller('people')
export class PeopleController {
  constructor(private readonly people: PeopleService) {}

  @Post()
  create(@Body() body: { firstName: string; lastName: string }) {
    return this.people.create(body);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.people.findOne(id);
  }

  // /people?q=John
  @Get()
  search(@Query('q') q?: string) {
    if (!q) return [];
    return this.people.searchByName(q);
  }

  // POST /people/:id/parents  { "targetId": "<parentId>" }
  @Post(':id/parents')
  addParent(@Param('id') childId: string, @Body() body: { targetId: string }) {
    return this.people.addParent(childId, body.targetId);
  }

  // POST /people/:id/spouses  { "targetId": "<spouseId>" }
  @Post(':id/spouses')
  addSpouse(@Param('id') aId: string, @Body() body: { targetId: string }) {
    return this.people.addSpouse(aId, body.targetId);
  }
}
