import { Controller, Get, Header, Param } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { OrdersService } from './orders.service';
import { renderInvitePage } from './invite-page';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// nginx proxies /invite/:id here; the SPA then boots from the same HTML as before.
@Controller('invite-page')
export class InvitePageController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get(':id')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-cache')
  async render(@Param('id') id: string): Promise<string> {
    // Read per request so a frontend redeploy is picked up without restarting the backend.
    const indexHtml = readFileSync(
      process.env.FRONTEND_INDEX_PATH || join(process.cwd(), '../frontend/dist/index.html'),
      'utf8',
    );
    if (!UUID_RE.test(id)) return indexHtml;
    try {
      const order = await this.ordersService.findOne(id);
      return renderInvitePage(indexHtml, order, process.env.SITE_URL || 'https://web-taklifnoma.uz');
    } catch {
      return indexHtml; // unknown order: the SPA shows its own "not found" state
    }
  }
}
