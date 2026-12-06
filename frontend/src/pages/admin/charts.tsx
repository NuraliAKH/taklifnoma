import { useMemo, useState, useId } from 'react';
import type { ReactNode } from 'react';
import {
  formatChartDate,
  formatNumber,
  type OverviewDailyPoint,
  type OverviewFunnelStep,
} from './api';

interface DailyVisitorsOrdersChartProps {
  data: OverviewDailyPoint[];
}

function niceMax(rawMax: number): number {
  if (rawMax <= 0) return 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  if (normalized <= 1.2) return Math.ceil(1.2 * magnitude);
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

export function DailyVisitorsOrdersChart({ data }: DailyVisitorsOrdersChartProps) {
  const gradientId = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const width = 760;
  const height = 270;
  const padLeft = 44;
  const padRight = 40;
  const padTop = 18;
  const padBottom = 34;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const { maxVisitors, maxOrders, points, xStep, barWidth } = useMemo(() => {
    const rawV = data.reduce((acc, item) => Math.max(acc, item.visitors || 0), 0);
    const rawO = data.reduce((acc, item) => Math.max(acc, item.orders || 0), 0);
    const mv = niceMax(rawV);
    const mo = Math.max(4, niceMax(rawO));

    const count = data.length;
    const step = count > 1 ? plotWidth / count : plotWidth;
    const bw = Math.max(4, Math.min(26, step * 0.48));

    const pts = data.map((item, index) => {
      const cx =
        count === 1
          ? padLeft + plotWidth / 2
          : padLeft + step * index + step / 2;
      const vRatio = Math.min(1, (item.visitors || 0) / mv);
      const oRatio = Math.min(1, (item.orders || 0) / mo);
      const paidRatio = Math.min(1, (item.paidOrders || 0) / mo);

      const vy = padTop + plotHeight * (1 - vRatio);
      const oy = padTop + plotHeight * (1 - oRatio);
      const py = padTop + plotHeight * (1 - paidRatio);

      return {
        ...item,
        index,
        cx,
        vy,
        oy,
        oHeight: padTop + plotHeight - oy,
        py,
        pHeight: padTop + plotHeight - py,
      };
    });

    return {
      maxVisitors: mv,
      maxOrders: mo,
      points: pts,
      xStep: step,
      barWidth: bw,
    };
  }, [data, padLeft, padTop, plotHeight, plotWidth]);

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col items-center justify-center min-h-[260px] text-center">
        <p className="text-sm font-medium text-slate-300">Нет данных за выбранный период</p>
        <p className="text-xs text-slate-500 mt-1">Выберите более широкий интервал дат</p>
      </div>
    );
  }

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.cx.toFixed(1)} ${pt.vy.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].cx.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} L ${points[0].cx.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStride = Math.max(1, Math.ceil(points.length / 7));
  const activePoint = activeIndex !== null && points[activeIndex] ? points[activeIndex] : null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Динамика по дням</h3>
          <p className="text-xs text-slate-400">Посетители и заказы (Asia/Tashkent)</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-400 rounded-full" />
            Посетители
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-400/45 border border-sky-400/50" />
            Заказы
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/75" />
            Оплачено
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="График посетителей и заказов по дням"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines & Y-axis labels */}
          {yTicks.map((ratio) => {
            const y = padTop + plotHeight * (1 - ratio);
            const leftVal = Math.round(maxVisitors * ratio);
            const rightVal = Math.round(maxOrders * ratio);

            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray={ratio === 0 ? undefined : '3 3'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10"
                  className="tabular-nums"
                >
                  {formatNumber(leftVal)}
                </text>
                <text
                  x={width - padRight + 8}
                  y={y + 3.5}
                  textAnchor="start"
                  fill="#64748b"
                  fontSize="10"
                  className="tabular-nums"
                >
                  {formatNumber(rightVal)}
                </text>
              </g>
            );
          })}

          {/* Orders & Paid bars */}
          {points.map((pt) => {
            const isSelected = activeIndex === pt.index;
            const bx = pt.cx - barWidth / 2;
            return (
              <g key={pt.date}>
                {pt.oHeight > 0 && (
                  <rect
                    x={bx}
                    y={pt.oy}
                    width={barWidth}
                    height={pt.oHeight}
                    rx={Math.min(3, barWidth / 3)}
                    fill={isSelected ? 'rgba(56, 189, 248, 0.55)' : 'rgba(56, 189, 248, 0.28)'}
                  />
                )}
                {pt.pHeight > 0 && (
                  <rect
                    x={bx + (barWidth > 8 ? 1.5 : 0)}
                    y={pt.py}
                    width={barWidth > 8 ? barWidth - 3 : barWidth}
                    height={pt.pHeight}
                    rx={Math.min(2, barWidth / 4)}
                    fill={isSelected ? 'rgba(52, 211, 153, 0.9)' : 'rgba(52, 211, 153, 0.65)'}
                  />
                )}
              </g>
            );
          })}

          {/* Visitors area & line */}
          {points.length > 1 && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Active vertical guide */}
          {activePoint && (
            <line
              x1={activePoint.cx}
              y1={padTop}
              x2={activePoint.cx}
              y2={padTop + plotHeight}
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Dots (shown on sparse charts or when hovered) */}
          {points.map((pt) => {
            const isSelected = activeIndex === pt.index;
            if (!isSelected && points.length > 31) return null;
            return (
              <circle
                key={`dot-${pt.date}`}
                cx={pt.cx}
                cy={pt.vy}
                r={isSelected ? 4.5 : points.length === 1 ? 4.5 : 2.5}
                fill={isSelected ? '#fbbf24' : '#f59e0b'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            );
          })}

          {/* X-axis date labels */}
          {points.map((pt, idx) => {
            const isLast = idx === points.length - 1;
            const showLabel = idx % labelStride === 0 || (isLast && idx % labelStride !== 0 && points.length - 1 - Math.floor(idx / labelStride) * labelStride >= 2);
            if (!showLabel && points.length > 1) return null;

            return (
              <text
                key={`lbl-${pt.date}`}
                x={pt.cx}
                y={height - 10}
                textAnchor="middle"
                fill={activeIndex === pt.index ? '#f8fafc' : '#94a3b8'}
                fontSize="10"
                className="tabular-nums"
              >
                {formatChartDate(pt.date)}
              </text>
            );
          })}

          {/* Interactive hit targets */}
          {points.map((pt) => {
            const hitWidth = points.length === 1 ? plotWidth : xStep;
            const hitX = points.length === 1 ? padLeft : padLeft + pt.index * xStep;
            return (
              <rect
                key={`hit-${pt.date}`}
                x={hitX}
                y={padTop}
                width={hitWidth}
                height={plotHeight}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(pt.index)}
                onClick={() => setActiveIndex((prev) => (prev === pt.index ? null : pt.index))}
              />
            );
          })}
        </svg>

        {/* Tooltip */}
        {activePoint && (
          <div
            className="pointer-events-none absolute top-2 z-10 w-48 rounded-xl border border-slate-700 bg-slate-950/95 p-3 shadow-xl text-xs"
            style={{
              left: activePoint.cx > width * 0.58 ? undefined : `${Math.min(72, Math.max(4, (activePoint.cx / width) * 100))}%`,
              right: activePoint.cx > width * 0.58 ? `${Math.min(72, Math.max(4, ((width - activePoint.cx) / width) * 100))}%` : undefined,
            }}
          >
            <div className="font-semibold text-slate-100 border-b border-slate-800 pb-1.5 mb-1.5">
              {formatChartDate(activePoint.date)} ({activePoint.date})
            </div>
            <div className="space-y-1 tabular-nums">
              <div className="flex justify-between text-slate-300">
                <span>Посетители</span>
                <span className="font-semibold text-amber-400">{formatNumber(activePoint.visitors)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Просмотры</span>
                <span className="font-medium text-slate-100">{formatNumber(activePoint.pageviews)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Регистрации</span>
                <span className="font-medium text-slate-100">{formatNumber(activePoint.registrations)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Заказы</span>
                <span className="font-medium text-sky-400">{formatNumber(activePoint.orders)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Оплачено</span>
                <span className="font-semibold text-emerald-400">{formatNumber(activePoint.paidOrders)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface FunnelChartProps {
  steps: OverviewFunnelStep[];
}

export function FunnelChart({ steps }: FunnelChartProps) {
  if (steps.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-center min-h-[220px] text-center">
        <p className="text-sm font-medium text-slate-300">Нет данных по воронке</p>
      </div>
    );
  }

  const firstCount = steps[0]?.count || 0;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-100">Воронка конверсии</h3>
        <p className="text-xs text-slate-400">От визита до оплаченного заказа</p>
      </div>

      <div className="flex flex-col gap-3.5">
        {steps.map((step, index) => {
          const prevCount = index > 0 ? steps[index - 1]?.count || 0 : step.count;
          const pctFromFirst =
            firstCount > 0 ? Math.min(100, (step.count / firstCount) * 100) : index === 0 ? 100 : 0;
          const pctFromPrev =
            index === 0
              ? 100
              : prevCount > 0
                ? Math.min(100, (step.count / prevCount) * 100)
                : 0;

          const barWidth = step.count > 0 ? Math.max(2, pctFromFirst) : 0;

          return (
            <div key={step.key} className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-[11px] flex items-center justify-center shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="font-medium text-slate-200 truncate">{step.label}</span>
                </div>

                <div className="flex items-center gap-2.5 tabular-nums shrink-0">
                  {index > 0 && (
                    <span className="text-[11px] text-slate-400">
                      шаг {pctFromPrev.toFixed(1)}%
                    </span>
                  )}
                  <span className="text-[11px] text-amber-400 font-medium">
                    {pctFromFirst.toFixed(1)}%
                  </span>
                  <span className="text-sm font-semibold text-slate-100 min-w-[3.2rem] text-right">
                    {formatNumber(step.count)}
                  </span>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{
                    width: `${barWidth}%`,
                    opacity: Math.max(0.45, 1 - index * 0.14),
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface ShareListItem {
  key: string;
  label: string;
  sublabel?: string;
  value: number;
}

interface ShareListCardProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  items: ShareListItem[];
  emptyText?: string;
  valueSuffix?: string;
}

export function ShareListCard({
  title,
  subtitle,
  icon,
  items,
  emptyText = 'Нет данных за выбранный период',
  valueSuffix = '',
}: ShareListCardProps) {
  const maxValue = items.reduce((acc, item) => Math.max(acc, item.value), 0);
  const totalValue = items.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            {icon}
            <span className="truncate">{title}</span>
          </h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">{emptyText}</div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((item) => {
            const barPct = maxValue > 0 ? Math.max(2, (item.value / maxValue) * 100) : 0;
            const sharePct = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(0) : '0';

            return (
              <div key={item.key} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <div className="min-w-0 flex-1">
                    <span className="text-slate-200 font-medium break-all line-clamp-1" title={item.label}>
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="text-[11px] text-slate-500 ml-1.5">{item.sublabel}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-[11px] text-slate-500">{sharePct}%</span>
                    <span className="font-semibold text-slate-100">
                      {formatNumber(item.value)}
                      {valueSuffix}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500/80"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
