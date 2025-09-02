import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('auth')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post('register')
  register(@Body() body: { email: string; password: string }) {
    return this.users.register(body.email, body.password);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.users.login(body.email, body.password);
  }

  // For front-end to refresh state if needed
  @Get('me/:userId')
  me(@Param('userId') userId: string) {
    return this.users.me(userId);
  }

  // Called by frontend after user info form is stored successfully
  @Post('onboarding-complete')
  complete(@Body() body: { userId: string }) {
    return this.users.setOnboardingComplete(body.userId);
  }
}
