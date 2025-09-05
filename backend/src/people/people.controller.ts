// src/people/people.controller.ts
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { PeopleService } from './people.service';

@Controller('people')
export class PeopleController {
  constructor(private readonly people: PeopleService) {}

  /**
   * GET /people/bootstrap?userId=...
   * - Returns (or creates) the root Person for this logged-in user.
   * - Frontend stores root._id and uses it for tree calls.
   */
  @Get('bootstrap')
  async bootstrap(@Query('userId') userId: string) {
    if (!userId) throw new BadRequestException('userId required');

    const root = await this.people.ensureRootForUser(userId);

    return {
      root: {
        _id: String(root._id),
        firstName: root.firstName,
        lastName: root.lastName ?? null,
        age: root.age ?? null,
        gender: root.gender ?? null,
      },
    };
  }
}
