import { Body, Controller, Get, Post } from '@nestjs/common';
import { RelationsService } from './relations.service';

@Controller('relation-types')
export class RelationsController {
  constructor(private readonly svc: RelationsService) {}

  @Get()
  list() { return this.svc.list(); }

  @Post()
  add(@Body() body: { key: string; label: string }) {
    return this.svc.addType(body.key, body.label);
  }
}
