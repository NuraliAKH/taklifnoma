import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as geoip from 'geoip-lite';
import { PrismaService } from '../prisma/prisma.service';
import { TrackDto } from './track.dto';

const BOT_UA_RE = /bot|crawl|spider|headless|preview/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PAGE_SIZE = 30;
const EXPORT_LIMIT = 50000;
const TASHKENT_TZ = 'Asia/Tashkent';

export type ExportKind = 'users' | 'events' | 'visitors';

interface ParsedUserAgent {
  device: 'mobile' | 'tablet' | 'desktop';
  browser: 'Chrome' | 'Safari' | 'Firefox' | 'Edge' | 'Yandex' | 'Opera' | 'Samsung' | 'Other';
  os: 'Android' | 'iOS' | 'Windows' | 'macOS' | 'Linux' | 'Other';
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async track(
    dto: TrackDto,
    options: {
      userId: number | null;
      userAgent: string;
      ip: string | undefined;
      cfCountry: string | string[] | undefined;
    },
  ): Promise<void> {
    if (BOT_UA_RE.test(options.userAgent)) {
      return;
    }
    if (dto.path.startsWith('/admin')) {
      return;
    }

    let validUserId: number | null = null;
    if (options.userId !== null && Number.isInteger(options.userId) && options.userId > 0) {
      const existing = await this.prisma.user.findUnique({
        where: { id: options.userId },
        select: { id: true },
      });
      if (existing) {
        validUserId = existing.id;
      }
    }

    const ua = this.parseUserAgent(options.userAgent);
    const geo = this.resolveGeo(options.ip, options.cfCountry);

    await this.prisma.$executeRaw`
      INSERT INTO "analytics_events" (
        "visitor_id", "session_id", "user_id", "path", "referrer",
        "utm_source", "utm_medium", "utm_campaign",
        "device", "browser", "os", "country", "city", "screen", "createdAt"
      ) VALUES (
        ${dto.visitorId}, ${dto.sessionId}, ${validUserId}, ${dto.path}, ${dto.referrer},
        ${dto.utmSource}, ${dto.utmMedium}, ${dto.utmCampaign},
        ${ua.device}, ${ua.browser}, ${ua.os}, ${geo.country}, ${geo.city}, ${dto.screen},
        NOW() AT TIME ZONE 'UTC'
      )
    `;
  }

  async getOverview(from?: string, to?: string) {
    const range = this.resolveDateRange(from, to);

    const [
      onlineRows,
      eventTotalsRows,
      userTotalsRows,
      orderTotalsRows,
      dailyEventsRows,
      dailyUsersRows,
      dailyOrdersRows,
      topPagesRows,
      sourcesRows,
      devicesRows,
      countriesRows,
    ] = await Promise.all([
      this.prisma.$queryRaw<Array<{ cnt: bigint }>>`
        SELECT COUNT(DISTINCT visitor_id) AS cnt
        FROM analytics_events
        WHERE "createdAt" >= (NOW() AT TIME ZONE 'UTC') - INTERVAL '5 minutes'
      `,
      this.prisma.$queryRaw<
        Array<{ visitors: bigint; sessions: bigint; pageviews: bigint; editor_visitors: bigint }>
      >`
        SELECT
          COUNT(DISTINCT visitor_id) AS visitors,
          COUNT(DISTINCT session_id) AS sessions,
          COUNT(*) AS pageviews,
          COUNT(DISTINCT visitor_id) FILTER (WHERE path LIKE '/editor/%') AS editor_visitors
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
      `,
      this.prisma.$queryRaw<Array<{ registrations: bigint }>>`
        SELECT COUNT(*) AS registrations
        FROM users
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
      `,
      this.prisma.$queryRaw<
        Array<{ orders: bigint; paid_orders: bigint; revenue: Prisma.Decimal | number | string }>
      >`
        SELECT
          COUNT(*) AS orders,
          COUNT(*) FILTER (WHERE status IN ('paid', 'completed')) AS paid_orders,
          COALESCE(SUM(total_price) FILTER (WHERE status IN ('paid', 'completed')), 0) AS revenue
        FROM orders
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
      `,
      this.prisma.$queryRaw<Array<{ date: string; visitors: bigint; pageviews: bigint }>>`
        SELECT
          TO_CHAR(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent', 'YYYY-MM-DD') AS date,
          COUNT(DISTINCT visitor_id) AS visitors,
          COUNT(*) AS pageviews
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY date
      `,
      this.prisma.$queryRaw<Array<{ date: string; registrations: bigint }>>`
        SELECT
          TO_CHAR(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent', 'YYYY-MM-DD') AS date,
          COUNT(*) AS registrations
        FROM users
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY date
      `,
      this.prisma.$queryRaw<Array<{ date: string; orders: bigint; paid_orders: bigint }>>`
        SELECT
          TO_CHAR(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent', 'YYYY-MM-DD') AS date,
          COUNT(*) AS orders,
          COUNT(*) FILTER (WHERE status IN ('paid', 'completed')) AS paid_orders
        FROM orders
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY date
      `,
      this.prisma.$queryRaw<Array<{ path: string; views: bigint; visitors: bigint }>>`
        SELECT
          path,
          COUNT(*) AS views,
          COUNT(DISTINCT visitor_id) AS visitors
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY path
        ORDER BY views DESC, visitors DESC
        LIMIT 10
      `,
      this.prisma.$queryRaw<Array<{ source: string; visitors: bigint }>>`
        SELECT
          COALESCE(
            NULLIF(utm_source, ''),
            NULLIF(
              REGEXP_REPLACE(
                REGEXP_REPLACE(referrer, '^https?://(www[.])?', '', 'i'),
                '[/?#].*$',
                ''
              ),
              ''
            ),
            'Прямые'
          ) AS source,
          COUNT(DISTINCT visitor_id) AS visitors
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY source
        ORDER BY visitors DESC
      `,
      this.prisma.$queryRaw<Array<{ device: string; visitors: bigint }>>`
        SELECT device, COUNT(DISTINCT visitor_id) AS visitors
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY device
        ORDER BY visitors DESC
      `,
      this.prisma.$queryRaw<Array<{ country: string | null; city: string | null; visitors: bigint }>>`
        SELECT country, city, COUNT(DISTINCT visitor_id) AS visitors
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
        GROUP BY country, city
        ORDER BY visitors DESC
        LIMIT 10
      `,
    ]);

    const eventTotals = eventTotalsRows[0];
    const userTotals = userTotalsRows[0];
    const orderTotals = orderTotalsRows[0];

    const visitorsCount = this.toNumber(eventTotals?.visitors);
    const sessionsCount = this.toNumber(eventTotals?.sessions);
    const pageviewsCount = this.toNumber(eventTotals?.pageviews);
    const editorVisitorsCount = this.toNumber(eventTotals?.editor_visitors);
    const registrationsCount = this.toNumber(userTotals?.registrations);
    const ordersCount = this.toNumber(orderTotals?.orders);
    const paidOrdersCount = this.toNumber(orderTotals?.paid_orders);
    const revenueAmount = this.toNumber(orderTotals?.revenue);

    const eventsByDate = new Map(dailyEventsRows.map((r) => [r.date, r]));
    const usersByDate = new Map(dailyUsersRows.map((r) => [r.date, r]));
    const ordersByDate = new Map(dailyOrdersRows.map((r) => [r.date, r]));

    const daily = this.enumerateDates(range.from, range.to).map((date) => {
      const ev = eventsByDate.get(date);
      const us = usersByDate.get(date);
      const ord = ordersByDate.get(date);
      return {
        date,
        visitors: this.toNumber(ev?.visitors),
        pageviews: this.toNumber(ev?.pageviews),
        registrations: this.toNumber(us?.registrations),
        orders: this.toNumber(ord?.orders),
        paidOrders: this.toNumber(ord?.paid_orders),
      };
    });

    return {
      online: this.toNumber(onlineRows[0]?.cnt),
      totals: {
        visitors: visitorsCount,
        sessions: sessionsCount,
        pageviews: pageviewsCount,
        registrations: registrationsCount,
        orders: ordersCount,
        paidOrders: paidOrdersCount,
        revenue: revenueAmount,
      },
      daily,
      funnel: [
        { key: 'visit', label: 'Визиты', count: visitorsCount },
        { key: 'editor', label: 'Редактор', count: editorVisitorsCount },
        { key: 'order', label: 'Заказы', count: ordersCount },
        { key: 'paid', label: 'Оплачено', count: paidOrdersCount },
      ],
      topPages: topPagesRows.map((r) => ({
        path: r.path,
        views: this.toNumber(r.views),
        visitors: this.toNumber(r.visitors),
      })),
      sources: sourcesRows.map((r) => ({
        source: r.source,
        visitors: this.toNumber(r.visitors),
      })),
      devices: devicesRows.map((r) => ({
        device: r.device,
        visitors: this.toNumber(r.visitors),
      })),
      countries: countriesRows.map((r) => ({
        country: r.country,
        city: r.city,
        visitors: this.toNumber(r.visitors),
      })),
    };
  }

  async getVisitors(from?: string, to?: string, pageParam?: string) {
    const range = this.resolveDateRange(from, to);
    const page = this.parsePage(pageParam);
    const offset = (page - 1) * PAGE_SIZE;

    const [items, totalRows] = await Promise.all([
      this.queryVisitors(range.fromDate, range.toNextDayDate, PAGE_SIZE, offset),
      this.prisma.$queryRaw<Array<{ cnt: bigint }>>`
        SELECT COUNT(DISTINCT visitor_id) AS cnt
        FROM analytics_events
        WHERE "createdAt" >= ${range.fromDate} AND "createdAt" < ${range.toNextDayDate}
      `,
    ]);

    return {
      items,
      total: this.toNumber(totalRows[0]?.cnt),
      page,
      size: PAGE_SIZE,
    };
  }

  async getUsers(search?: string, pageParam?: string) {
    const page = this.parsePage(pageParam);
    const offset = (page - 1) * PAGE_SIZE;
    const trimmed = search?.trim();
    const whereClause = trimmed
      ? Prisma.sql`WHERE (u.email ILIKE ${`%${trimmed}%`} OR u.name ILIKE ${`%${trimmed}%`})`
      : Prisma.empty;

    const [rows, totalRows] = await Promise.all([
      this.prisma.$queryRaw<
        Array<{
          id: number;
          email: string;
          name: string | null;
          role: string;
          createdAt: Date;
          has_google: boolean;
          orders_count: bigint;
          paid_sum: Prisma.Decimal | number | string;
          last_seen: Date | null;
        }>
      >`
        SELECT
          u.id,
          u.email,
          u.name,
          u.role,
          u."createdAt",
          (u.google_id IS NOT NULL AND u.google_id <> '') AS has_google,
          (SELECT COUNT(*) FROM orders o WHERE o."userId" = u.id) AS orders_count,
          (
            SELECT COALESCE(SUM(o.total_price), 0)
            FROM orders o
            WHERE o."userId" = u.id AND o.status IN ('paid', 'completed')
          ) AS paid_sum,
          (SELECT MAX(e."createdAt") FROM analytics_events e WHERE e.user_id = u.id) AS last_seen
        FROM users u
        ${whereClause}
        ORDER BY u."createdAt" DESC, u.id DESC
        LIMIT ${PAGE_SIZE} OFFSET ${offset}
      `,
      this.prisma.$queryRaw<Array<{ cnt: bigint }>>`
        SELECT COUNT(*) AS cnt
        FROM users u
        ${whereClause}
      `,
    ]);

    return {
      items: rows.map((r) => ({
        id: Number(r.id),
        email: r.email,
        name: r.name,
        role: r.role,
        createdAt: this.toIso(r.createdAt),
        googleId: Boolean(r.has_google),
        ordersCount: this.toNumber(r.orders_count),
        paidSum: this.toNumber(r.paid_sum),
        lastSeen: this.toIso(r.last_seen),
      })),
      total: this.toNumber(totalRows[0]?.cnt),
      page,
      size: PAGE_SIZE,
    };
  }

  async getUserDetails(id: number) {
    const userRows = await this.prisma.$queryRaw<
      Array<{
        id: number;
        email: string;
        name: string | null;
        avatar: string | null;
        role: string;
        createdAt: Date;
      }>
    >`
      SELECT id, email, name, avatar, role, "createdAt"
      FROM users
      WHERE id = ${id}
      LIMIT 1
    `;

    const userRow = userRows[0];
    if (!userRow) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const [ordersRows, visitorIdRows, eventsRows] = await Promise.all([
      this.prisma.$queryRaw<
        Array<{
          id: string;
          status: string;
          total_price: Prisma.Decimal | number | string;
          createdAt: Date;
          templateId: number | null;
        }>
      >`
        SELECT id, status, total_price, "createdAt", "templateId"
        FROM orders
        WHERE "userId" = ${id}
        ORDER BY "createdAt" DESC
      `,
      this.prisma.$queryRaw<Array<{ visitor_id: string }>>`
        SELECT DISTINCT visitor_id
        FROM analytics_events
        WHERE user_id = ${id}
      `,
      this.prisma.$queryRaw<
        Array<{
          createdAt: Date;
          path: string;
          device: string;
          city: string | null;
          country: string | null;
          referrer: string | null;
        }>
      >`
        SELECT "createdAt", path, device, city, country, referrer
        FROM analytics_events
        WHERE user_id = ${id}
           OR visitor_id IN (SELECT visitor_id FROM analytics_events WHERE user_id = ${id})
        ORDER BY "createdAt" DESC, id DESC
        LIMIT 200
      `,
    ]);

    return {
      user: {
        id: Number(userRow.id),
        email: userRow.email,
        name: userRow.name,
        avatar: userRow.avatar,
        role: userRow.role,
        createdAt: this.toIso(userRow.createdAt),
      },
      orders: ordersRows.map((o) => ({
        id: o.id,
        status: o.status,
        total_price: this.toNumber(o.total_price),
        createdAt: this.toIso(o.createdAt),
        templateId: o.templateId !== null ? Number(o.templateId) : null,
      })),
      visitorIds: visitorIdRows.map((v) => v.visitor_id),
      events: eventsRows.map((e) => ({
        createdAt: this.toIso(e.createdAt),
        path: e.path,
        device: e.device,
        city: e.city,
        country: e.country,
        referrer: e.referrer,
      })),
    };
  }

  async getEvents(from?: string, to?: string, pageParam?: string, pathParam?: string) {
    const range = this.resolveDateRange(from, to);
    const page = this.parsePage(pageParam);
    const offset = (page - 1) * PAGE_SIZE;
    const trimmedPath = pathParam?.trim();
    const pathClause = trimmedPath
      ? Prisma.sql`AND e.path ILIKE ${`%${trimmedPath}%`}`
      : Prisma.empty;

    const [rows, totalRows] = await Promise.all([
      this.prisma.$queryRaw<
        Array<{
          id: bigint;
          createdAt: Date;
          visitor_id: string;
          user_id: number | null;
          email: string | null;
          path: string;
          referrer: string | null;
          device: string;
          browser: string;
          os: string;
          country: string | null;
          city: string | null;
        }>
      >`
        SELECT
          e.id,
          e."createdAt",
          e.visitor_id,
          e.user_id,
          u.email,
          e.path,
          e.referrer,
          e.device,
          e.browser,
          e.os,
          e.country,
          e.city
        FROM analytics_events e
        LEFT JOIN users u ON u.id = e.user_id
        WHERE e."createdAt" >= ${range.fromDate} AND e."createdAt" < ${range.toNextDayDate}
        ${pathClause}
        ORDER BY e."createdAt" DESC, e.id DESC
        LIMIT ${PAGE_SIZE} OFFSET ${offset}
      `,
      this.prisma.$queryRaw<Array<{ cnt: bigint }>>`
        SELECT COUNT(*) AS cnt
        FROM analytics_events e
        WHERE e."createdAt" >= ${range.fromDate} AND e."createdAt" < ${range.toNextDayDate}
        ${pathClause}
      `,
    ]);

    return {
      items: rows.map((r) => ({
        id: this.toNumber(r.id),
        createdAt: this.toIso(r.createdAt),
        visitorId: r.visitor_id,
        userId: r.user_id !== null ? Number(r.user_id) : null,
        email: r.email ?? null,
        path: r.path,
        referrer: r.referrer,
        device: r.device,
        browser: r.browser,
        os: r.os,
        country: r.country,
        city: r.city,
      })),
      total: this.toNumber(totalRows[0]?.cnt),
      page,
      size: PAGE_SIZE,
    };
  }

  async getInvites(from?: string, to?: string) {
    const range = this.resolveDateRange(from, to);

    const rows = await this.prisma.$queryRaw<
      Array<{
        order_id: string;
        owner_email: string | null;
        template_id: number | null;
        opens: bigint;
        unique_visitors: bigint;
        last_open: Date;
        mobile: bigint;
        desktop: bigint;
        tablet: bigint;
      }>
    >`
      WITH invite_events AS (
        SELECT
          SPLIT_PART(SPLIT_PART(SUBSTRING(e.path FROM 9), '?', 1), '/', 1) AS order_id,
          e.visitor_id,
          e."createdAt",
          e.device
        FROM analytics_events e
        WHERE e."createdAt" >= ${range.fromDate}
          AND e."createdAt" < ${range.toNextDayDate}
          AND e.path LIKE '/invite/%'
      ),
      agg AS (
        SELECT
          order_id,
          COUNT(*) AS opens,
          COUNT(DISTINCT visitor_id) AS unique_visitors,
          MAX("createdAt") AS last_open,
          COUNT(*) FILTER (WHERE device = 'mobile') AS mobile,
          COUNT(*) FILTER (WHERE device = 'desktop') AS desktop,
          COUNT(*) FILTER (WHERE device = 'tablet') AS tablet
        FROM invite_events
        WHERE order_id <> ''
        GROUP BY order_id
      )
      SELECT
        a.order_id,
        u.email AS owner_email,
        o."templateId" AS template_id,
        a.opens,
        a.unique_visitors,
        a.last_open,
        a.mobile,
        a.desktop,
        a.tablet
      FROM agg a
      LEFT JOIN orders o ON o.id::text = a.order_id
      LEFT JOIN users u ON u.id = o."userId"
      ORDER BY a.opens DESC, a.last_open DESC
    `;

    return rows.map((r) => ({
      orderId: r.order_id,
      ownerEmail: r.owner_email ?? null,
      templateId: r.template_id !== null ? Number(r.template_id) : null,
      opens: this.toNumber(r.opens),
      uniqueVisitors: this.toNumber(r.unique_visitors),
      lastOpen: this.toIso(r.last_open),
      devices: {
        mobile: this.toNumber(r.mobile),
        desktop: this.toNumber(r.desktop),
        tablet: this.toNumber(r.tablet),
      },
    }));
  }

  async exportCsv(kindParam?: string, from?: string, to?: string) {
    if (kindParam !== 'users' && kindParam !== 'events' && kindParam !== 'visitors') {
      throw new BadRequestException('kind must be one of: users, events, visitors');
    }
    const kind: ExportKind = kindParam;
    const range = this.resolveDateRange(from, to);
    const filename = `${kind}-${range.from}-${range.to}.csv`;

    if (kind === 'users') {
      const rows = await this.prisma.$queryRaw<
        Array<{
          id: number;
          email: string;
          name: string | null;
          role: string;
          createdAt: Date;
          has_google: boolean;
          orders_count: bigint;
          paid_sum: Prisma.Decimal | number | string;
          last_seen: Date | null;
        }>
      >`
        SELECT
          u.id,
          u.email,
          u.name,
          u.role,
          u."createdAt",
          (u.google_id IS NOT NULL AND u.google_id <> '') AS has_google,
          (SELECT COUNT(*) FROM orders o WHERE o."userId" = u.id) AS orders_count,
          (
            SELECT COALESCE(SUM(o.total_price), 0)
            FROM orders o
            WHERE o."userId" = u.id AND o.status IN ('paid', 'completed')
          ) AS paid_sum,
          (SELECT MAX(e."createdAt") FROM analytics_events e WHERE e.user_id = u.id) AS last_seen
        FROM users u
        ORDER BY u."createdAt" DESC, u.id DESC
        LIMIT ${EXPORT_LIMIT}
      `;

      const csv = this.buildCsv(
        ['id', 'email', 'name', 'role', 'createdAt', 'googleId', 'ordersCount', 'paidSum', 'lastSeen'],
        rows.map((r) => [
          Number(r.id),
          r.email,
          r.name,
          r.role,
          this.toIso(r.createdAt),
          Boolean(r.has_google),
          this.toNumber(r.orders_count),
          this.toNumber(r.paid_sum),
          this.toIso(r.last_seen),
        ]),
      );
      return { filename, csv };
    }

    if (kind === 'visitors') {
      const visitors = await this.queryVisitors(range.fromDate, range.toNextDayDate, EXPORT_LIMIT, 0);
      const csv = this.buildCsv(
        [
          'visitorId',
          'userId',
          'email',
          'firstSeen',
          'lastSeen',
          'pageviews',
          'sessions',
          'device',
          'browser',
          'os',
          'country',
          'city',
          'source',
        ],
        visitors.map((v) => [
          v.visitorId,
          v.userId,
          v.email,
          v.firstSeen,
          v.lastSeen,
          v.pageviews,
          v.sessions,
          v.device,
          v.browser,
          v.os,
          v.country,
          v.city,
          v.source,
        ]),
      );
      return { filename, csv };
    }

    const eventRows = await this.prisma.$queryRaw<
      Array<{
        id: bigint;
        createdAt: Date;
        visitor_id: string;
        user_id: number | null;
        email: string | null;
        path: string;
        referrer: string | null;
        utm_source: string | null;
        utm_medium: string | null;
        utm_campaign: string | null;
        device: string;
        browser: string;
        os: string;
        country: string | null;
        city: string | null;
        screen: string | null;
      }>
    >`
      SELECT
        e.id,
        e."createdAt",
        e.visitor_id,
        e.user_id,
        u.email,
        e.path,
        e.referrer,
        e.utm_source,
        e.utm_medium,
        e.utm_campaign,
        e.device,
        e.browser,
        e.os,
        e.country,
        e.city,
        e.screen
      FROM analytics_events e
      LEFT JOIN users u ON u.id = e.user_id
      WHERE e."createdAt" >= ${range.fromDate} AND e."createdAt" < ${range.toNextDayDate}
      ORDER BY e."createdAt" DESC, e.id DESC
      LIMIT ${EXPORT_LIMIT}
    `;

    const csv = this.buildCsv(
      [
        'id',
        'createdAt',
        'visitorId',
        'userId',
        'email',
        'path',
        'referrer',
        'utmSource',
        'utmMedium',
        'utmCampaign',
        'device',
        'browser',
        'os',
        'country',
        'city',
        'screen',
      ],
      eventRows.map((e) => [
        this.toNumber(e.id),
        this.toIso(e.createdAt),
        e.visitor_id,
        e.user_id !== null ? Number(e.user_id) : null,
        e.email,
        e.path,
        e.referrer,
        e.utm_source,
        e.utm_medium,
        e.utm_campaign,
        e.device,
        e.browser,
        e.os,
        e.country,
        e.city,
        e.screen,
      ]),
    );
    return { filename, csv };
  }

  private async queryVisitors(fromDate: Date, toNextDayDate: Date, limit: number, offset: number) {
    const rows = await this.prisma.$queryRaw<
      Array<{
        visitor_id: string;
        user_id: number | null;
        email: string | null;
        first_seen: Date;
        last_seen: Date;
        pageviews: bigint;
        sessions: bigint;
        device: string | null;
        browser: string | null;
        os: string | null;
        country: string | null;
        city: string | null;
        source: string | null;
      }>
    >`
      WITH period_events AS (
        SELECT *
        FROM analytics_events
        WHERE "createdAt" >= ${fromDate} AND "createdAt" < ${toNextDayDate}
      ),
      agg AS (
        SELECT
          visitor_id,
          MIN("createdAt") AS first_seen,
          MAX("createdAt") AS last_seen,
          COUNT(*) AS pageviews,
          COUNT(DISTINCT session_id) AS sessions
        FROM period_events
        GROUP BY visitor_id
        ORDER BY last_seen DESC
        LIMIT ${limit} OFFSET ${offset}
      ),
      latest AS (
        SELECT DISTINCT ON (e.visitor_id)
          e.visitor_id,
          e.device,
          e.browser,
          e.os,
          e.country,
          e.city
        FROM period_events e
        INNER JOIN agg a ON a.visitor_id = e.visitor_id
        ORDER BY e.visitor_id, e."createdAt" DESC, e.id DESC
      ),
      latest_user AS (
        SELECT DISTINCT ON (e.visitor_id)
          e.visitor_id,
          e.user_id
        FROM period_events e
        INNER JOIN agg a ON a.visitor_id = e.visitor_id
        WHERE e.user_id IS NOT NULL
        ORDER BY e.visitor_id, e."createdAt" DESC, e.id DESC
      ),
      first_ev AS (
        SELECT DISTINCT ON (e.visitor_id)
          e.visitor_id,
          COALESCE(
            NULLIF(e.utm_source, ''),
            NULLIF(
              REGEXP_REPLACE(
                REGEXP_REPLACE(e.referrer, '^https?://(www[.])?', '', 'i'),
                '[/?#].*$',
                ''
              ),
              ''
            ),
            'Прямые'
          ) AS source
        FROM period_events e
        INNER JOIN agg a ON a.visitor_id = e.visitor_id
        ORDER BY e.visitor_id, e."createdAt" ASC, e.id ASC
      )
      SELECT
        a.visitor_id,
        lu.user_id,
        u.email,
        a.first_seen,
        a.last_seen,
        a.pageviews,
        a.sessions,
        l.device,
        l.browser,
        l.os,
        l.country,
        l.city,
        f.source
      FROM agg a
      LEFT JOIN latest l ON l.visitor_id = a.visitor_id
      LEFT JOIN latest_user lu ON lu.visitor_id = a.visitor_id
      LEFT JOIN users u ON u.id = lu.user_id
      LEFT JOIN first_ev f ON f.visitor_id = a.visitor_id
      ORDER BY a.last_seen DESC
    `;

    return rows.map((r) => ({
      visitorId: r.visitor_id,
      userId: r.user_id !== null ? Number(r.user_id) : null,
      email: r.email ?? null,
      firstSeen: this.toIso(r.first_seen),
      lastSeen: this.toIso(r.last_seen),
      pageviews: this.toNumber(r.pageviews),
      sessions: this.toNumber(r.sessions),
      device: r.device ?? 'desktop',
      browser: r.browser ?? 'Other',
      os: r.os ?? 'Other',
      country: r.country ?? null,
      city: r.city ?? null,
      source: r.source ?? 'Прямые',
    }));
  }

  private parseUserAgent(ua: string): ParsedUserAgent {
    let device: ParsedUserAgent['device'] = 'desktop';
    if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
      device = 'tablet';
    } else if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|iemobile/i.test(ua)) {
      device = 'mobile';
    }

    let browser: ParsedUserAgent['browser'] = 'Other';
    if (/yabrowser/i.test(ua)) {
      browser = 'Yandex';
    } else if (/samsungbrowser/i.test(ua)) {
      browser = 'Samsung';
    } else if (/opr\/|opera/i.test(ua)) {
      browser = 'Opera';
    } else if (/edg\/|edge\/|edgios|edga/i.test(ua)) {
      browser = 'Edge';
    } else if (/firefox|fxios/i.test(ua)) {
      browser = 'Firefox';
    } else if (/chrome|crios/i.test(ua)) {
      browser = 'Chrome';
    } else if (/safari/i.test(ua)) {
      browser = 'Safari';
    }

    let os: ParsedUserAgent['os'] = 'Other';
    if (/android/i.test(ua)) {
      os = 'Android';
    } else if (/iphone|ipad|ipod/i.test(ua)) {
      os = 'iOS';
    } else if (/windows/i.test(ua)) {
      os = 'Windows';
    } else if (/macintosh|mac os x/i.test(ua)) {
      os = 'macOS';
    } else if (/linux/i.test(ua)) {
      os = 'Linux';
    }

    return { device, browser, os };
  }

  private resolveGeo(
    rawIp: string | undefined,
    cfCountryHeader: string | string[] | undefined,
  ): { country: string | null; city: string | null } {
    const cfRaw = Array.isArray(cfCountryHeader) ? cfCountryHeader[0] : cfCountryHeader;
    let country: string | null = null;
    if (typeof cfRaw === 'string') {
      const code = cfRaw.trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1') {
        country = code;
      }
    }

    let city: string | null = null;
    if (rawIp) {
      const normalizedIp = rawIp.replace(/^::ffff:/i, '').trim();
      if (normalizedIp) {
        try {
          const lookup = geoip.lookup(normalizedIp);
          if (lookup) {
            if (!country && lookup.country) {
              country = lookup.country.slice(0, 2).toUpperCase();
            }
            if (lookup.city) {
              city = lookup.city.slice(0, 100);
            }
          }
        } catch {
          // Ignore geoip lookup errors
        }
      }
    }

    return { country, city };
  }

  private resolveDateRange(fromParam?: string, toParam?: string) {
    const today = this.formatDateInTashkent(new Date());
    const to = toParam ? this.assertIsoDate(toParam, 'to') : today;
    const from = fromParam ? this.assertIsoDate(fromParam, 'from') : this.shiftIsoDate(to, -6);

    const fromDate = new Date(`${from}T00:00:00+05:00`);
    const toStartDate = new Date(`${to}T00:00:00+05:00`);
    const toNextDayDate = new Date(toStartDate.getTime() + 24 * 60 * 60 * 1000);

    return { from, to, fromDate, toNextDayDate };
  }

  private assertIsoDate(value: string, field: string): string {
    const trimmed = value.trim();
    if (!ISO_DATE_RE.test(trimmed)) {
      throw new BadRequestException(`${field} must be YYYY-MM-DD`);
    }
    const parsed = new Date(`${trimmed}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) {
      throw new BadRequestException(`${field} is not a valid calendar date`);
    }
    return trimmed;
  }

  private formatDateInTashkent(date: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: TASHKENT_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  private shiftIsoDate(isoDate: string, days: number): string {
    const d = new Date(`${isoDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  private enumerateDates(from: string, to: string): string[] {
    if (from > to) {
      return [];
    }
    const dates: string[] = [];
    let current = from;
    for (let i = 0; i < 3660 && current <= to; i++) {
      dates.push(current);
      current = this.shiftIsoDate(current, 1);
    }
    return dates;
  }

  private parsePage(pageParam?: string): number {
    if (!pageParam) {
      return 1;
    }
    const n = parseInt(pageParam, 10);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  }

  private toNumber(value: unknown): number {
    if (value === null || value === undefined) {
      return 0;
    }
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : 0;
    }
    if (typeof value === 'bigint') {
      return Number(value);
    }
    if (typeof value === 'object' && typeof (value as { toNumber?: unknown }).toNumber === 'function') {
      return (value as { toNumber: () => number }).toNumber();
    }
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  private toIso(value: Date | string | null | undefined): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  private escapeCsvCell(value: unknown): string {
    if (value === null || value === undefined) {
      return '';
    }
    let str = value instanceof Date ? value.toISOString() : String(value);
    if (/^[=+\-@]/.test(str)) {
      str = `'${str}`;
    }
    if (/[";\r\n]/.test(str)) {
      str = `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  private buildCsv(headers: string[], rows: unknown[][]): string {
    const lines = [
      headers.map((h) => this.escapeCsvCell(h)).join(';'),
      ...rows.map((row) => row.map((cell) => this.escapeCsvCell(cell)).join(';')),
    ];
    return `\uFEFF${lines.join('\r\n')}`;
  }
}
