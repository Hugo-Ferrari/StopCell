import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './common/decorators/public.decorator';

@Controller() //expecificando que é um controller e que vai controlar um endpoint
export class AppController {
  constructor(private readonly appService: AppService) {} //instanciando o service com o construtor

  @Public()
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
