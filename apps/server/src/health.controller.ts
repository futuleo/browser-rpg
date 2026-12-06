import type { HealthResponse } from '@browser-rpg/shared';
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth(): HealthResponse {
    return { status: 'ok', service: 'browser-rpg-api' };
  }
}
