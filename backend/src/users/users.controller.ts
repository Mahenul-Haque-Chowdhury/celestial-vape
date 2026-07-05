import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/users')
export class UsersController {
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(
    @Req() req: { user: { id: string; email: string; role: string } },
  ) {
    return req.user;
  }
}
