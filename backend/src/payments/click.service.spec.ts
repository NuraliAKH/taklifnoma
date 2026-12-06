import * as crypto from 'crypto';
import { ClickService, ClickPrepareDto } from './click.service';

const SECRET = 'test-secret';

function signedDto(orderId: string, amount: number): ClickPrepareDto {
  const dto = {
    click_trans_id: 1,
    service_id: 108456,
    merchant_trans_id: orderId,
    amount,
    action: 0,
    error: 0,
    sign_time: '2026-12-06 12:00:00',
  } as ClickPrepareDto;
  const raw = `${dto.click_trans_id}${dto.service_id}${SECRET}${dto.merchant_trans_id}${dto.amount}${dto.action}${dto.sign_time}`;
  dto.sign_string = crypto.createHash('md5').update(raw).digest('hex');
  return dto;
}

function makeService(order: any, paidTx: any = null) {
  const prisma: any = {
    order: { findUnique: jest.fn().mockResolvedValue(order) },
    paymentTransaction: {
      findFirst: jest.fn().mockResolvedValue(paidTx),
      upsert: jest.fn().mockResolvedValue({}),
    },
  };
  const config: any = {
    get: (_k: string, d: string) => d,
    getOrThrow: () => SECRET,
  };
  return new ClickService(prisma, config);
}

describe('ClickService.prepare', () => {
  const id = '11111111-1111-1111-1111-111111111111';

  it('accepts payment for a rendered (completed) but unpaid order', async () => {
    const svc = makeService({ id, status: 'completed', total_price: 29000 });
    const res: any = await svc.prepare(signedDto(id, 29000));
    expect(res.error).toBe(0);
  });

  it('rejects an order already marked paid', async () => {
    const svc = makeService({ id, status: 'paid', total_price: 29000 });
    const res: any = await svc.prepare(signedDto(id, 29000));
    expect(res.error).toBe(-4);
  });

  it('rejects an order with a completed Click transaction', async () => {
    const svc = makeService({ id, status: 'completed', total_price: 29000 }, { id: 7 });
    const res: any = await svc.prepare(signedDto(id, 29000));
    expect(res.error).toBe(-4);
  });
});
