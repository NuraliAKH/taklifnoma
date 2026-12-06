import { useState, useEffect, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Monitor,
  RefreshCw,
  Search,
  ShoppingBag,
  Smartphone,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  downloadAnalyticsCsv,
  fetchEvents,
  fetchInvites,
  fetchOverview,
  fetchUserDetail,
  fetchUsers,
  fetchVisitors,
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatDeviceLabel,
  formatLocation,
  formatNumber,
  getAuthToken,
  getPeriodRange,
  shortenId,
  type AdminUserItem,
  type AnalyticsTab,
  type EventItem,
  type ExportKind,
  type InviteStatItem,
  type OverviewResponse,
  type PaginatedResponse,
  type PeriodKey,
  type UserDetailResponse,
  type VisitorItem,
} from './api';
import { DailyVisitorsOrdersChart, FunnelChart, ShareListCard } from './charts';

export interface AdminAnalyticsProps {
  tab: AnalyticsTab;
  token?: string;
}

const PERIOD_OPTIONS: { key: PeriodKey; label: string }[] = [
  { key: '1d', label: 'Сегодня' },
  { key: '7d', label: '7 дней' },
  { key: '30d', label: '30 дней' },
  { key: '90d', label: '90 дней' },
];

const ONLINE_REFRESH_INTERVAL_MS = 30_000;
const DEBOUNCE_DELAY_MS = 300;
const DEFAULT_PAGE_SIZE = 30;

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 flex flex-col items-center justify-center text-center gap-3">
      <AlertCircle className="w-8 h-8 text-rose-400" />
      <div>
        <p className="text-sm font-semibold text-slate-100">Не удалось загрузить данные</p>
        <p className="text-xs text-slate-400 mt-1">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors"
      >
        Повторить
      </button>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 flex flex-col items-center justify-center text-center gap-1.5">
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-5 animate-pulse">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between"
          >
            <div className="h-3 w-20 rounded bg-slate-800" />
            <div className="h-6 w-24 rounded bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 h-72 rounded-2xl border border-slate-800 bg-slate-900/70" />
        <div className="xl:col-span-4 h-72 rounded-2xl border border-slate-800 bg-slate-900/70" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-52 rounded-2xl border border-slate-800 bg-slate-900/70" />
        ))}
      </div>
    </div>
  );
}

function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col gap-3 animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-12 rounded-xl bg-slate-800/60" />
      ))}
    </div>
  );
}

function PaginationBar({
  page,
  total,
  size,
  onPageChange,
}: {
  page: number;
  total: number;
  size: number;
  onPageChange: (nextPage: number) => void;
}) {
  const safeSize = size > 0 ? size : DEFAULT_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  if (total === 0) return null;

  const start = (page - 1) * safeSize + 1;
  const end = Math.min(total, page * safeSize);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400">
      <div className="tabular-nums">
        Показано <span className="text-slate-200 font-medium">{formatNumber(start)}</span>–
        <span className="text-slate-200 font-medium">{formatNumber(end)}</span> из{' '}
        <span className="text-slate-200 font-medium">{formatNumber(total)}</span>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Назад
        </button>
        <span className="px-2 tabular-nums text-slate-300">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Вперёд
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  if (normalized === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Оплачено
      </span>
    );
  }
  if (normalized === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Готов
      </span>
    );
  }
  if (normalized === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/25">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Рендер
      </span>
    );
  }
  if (normalized === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/15 text-rose-400 border border-rose-500/25">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
        Ошибка
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/15 text-sky-400 border border-sky-500/25">
      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
      Ожидает
    </span>
  );
}

function UserProfileDrawer({
  userId,
  token,
  onClose,
}: {
  userId: number | null;
  token: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<UserDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (userId === null) {
      setData(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setAvatarFailed(false);

    fetchUserDetail(userId, token, controller.signal)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Ошибка загрузки профиля');
        setLoading(false);
      });

    return () => controller.abort();
  }, [userId, token, reloadTick]);

  useEffect(() => {
    if (userId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [userId, onClose]);

  if (userId === null) return null;

  const initials = (data?.user.name || data?.user.email || 'U').slice(0, 2).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Профиль пользователя"
      onClick={onClose}
    >
      <div
        className="w-full h-full md:max-w-2xl bg-slate-950 md:border-l border-slate-800 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 bg-slate-900/80 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-100 truncate">
              {data?.user.name || data?.user.email || `Пользователь #${userId}`}
            </h3>
            <p className="text-xs text-slate-400 truncate">ID: {userId}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Закрыть профиль"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
          {loading ? (
            <div className="flex flex-col gap-4 animate-pulse">
              <div className="h-28 rounded-2xl bg-slate-900 border border-slate-800" />
              <div className="h-36 rounded-2xl bg-slate-900 border border-slate-800" />
              <div className="h-56 rounded-2xl bg-slate-900 border border-slate-800" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={() => setReloadTick((v) => v + 1)} />
          ) : data ? (
            <>
              {/* User Info Card */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3.5">
                  {data.user.avatar && !avatarFailed ? (
                    <img
                      src={data.user.avatar}
                      alt={data.user.name || data.user.email}
                      onError={() => setAvatarFailed(true)}
                      className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-semibold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100 truncate">
                        {data.user.name || 'Без имени'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-slate-800 text-slate-300 border border-slate-700">
                        {data.user.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 truncate mt-0.5">{data.user.email}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Регистрация: {formatDateTime(data.user.createdAt)}
                    </p>
                  </div>
                </div>

                {data.visitorIds.length > 0 && (
                  <div className="pt-3 border-t border-slate-800/80">
                    <p className="text-[11px] text-slate-400 mb-1.5">
                      Связанные visitorId ({formatNumber(data.visitorIds.length)})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.visitorIds.map((vid) => (
                        <span
                          key={vid}
                          title={vid}
                          className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-400"
                        >
                          {shortenId(vid, 12)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Orders */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-100">
                    Заказы ({formatNumber(data.orders.length)})
                  </h4>
                </div>

                {data.orders.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">У пользователя пока нет заказов</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {data.orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-slate-300" title={order.id}>
                              #{shortenId(order.id, 8)}
                            </span>
                            <OrderStatusBadge status={order.status} />
                            {order.templateId !== null && (
                              <span className="text-[11px] text-slate-500">
                                Шаблон #{order.templateId}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            {formatDateTime(order.createdAt)}
                          </p>
                        </div>

                        <div className="text-sm font-semibold text-amber-400 tabular-nums shrink-0">
                          {formatCurrency(order.total_price)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Visits Timeline */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-100">
                    Таймлайн визитов ({formatNumber(data.events.length)})
                  </h4>
                  <span className="text-[11px] text-slate-500">Последние 200</span>
                </div>

                {data.events.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">События просмотров не найдены</p>
                ) : (
                  <div className="relative pl-4 border-l border-slate-800 flex flex-col gap-3">
                    {data.events.map((ev, idx) => (
                      <div key={`${ev.createdAt}-${ev.path}-${idx}`} className="relative">
                        <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-700 border-2 border-slate-950" />
                        <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-2.5 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs text-slate-100 break-all">
                              {ev.path}
                            </span>
                            <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                              {formatDateTime(ev.createdAt)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                            <span>{formatDeviceLabel(ev.device)}</span>
                            <span>{formatLocation(ev.city, ev.country)}</span>
                            {ev.referrer && (
                              <span className="text-slate-500 truncate max-w-[260px]" title={ev.referrer}>
                                Из: {ev.referrer}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  sublabel?: string;
  icon: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2 text-slate-400">
        <span className="text-xs font-medium truncate">{label}</span>
        <span className="text-slate-500 shrink-0">{icon}</span>
      </div>
      <div>
        <div
          className={`text-lg sm:text-xl font-bold tabular-nums tracking-tight ${
            accent ? 'text-amber-400' : 'text-slate-100'
          }`}
        >
          {value}
        </div>
        {sublabel && <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">{sublabel}</p>}
      </div>
    </div>
  );
}

export default function AdminAnalytics({ tab, token: propToken }: AdminAnalyticsProps) {
  const token = useMemo(() => getAuthToken(propToken), [propToken]);

  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [refreshTick, setRefreshTick] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  // Overview state
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Visitors state
  const [visitorsPage, setVisitorsPage] = useState(1);
  const [visitorsData, setVisitorsData] = useState<PaginatedResponse<VisitorItem> | null>(null);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [visitorsError, setVisitorsError] = useState<string | null>(null);

  // Users state
  const [usersSearchInput, setUsersSearchInput] = useState('');
  const debouncedUsersSearch = useDebouncedValue(usersSearchInput, DEBOUNCE_DELAY_MS);
  const [usersPage, setUsersPage] = useState(1);
  const [usersData, setUsersData] = useState<PaginatedResponse<AdminUserItem> | null>(null);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  // Events state
  const [eventsPathInput, setEventsPathInput] = useState('');
  const debouncedEventsPath = useDebouncedValue(eventsPathInput, DEBOUNCE_DELAY_MS);
  const [eventsPage, setEventsPage] = useState(1);
  const [eventsData, setEventsData] = useState<PaginatedResponse<EventItem> | null>(null);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);

  // Invites state
  const [invitesData, setInvitesData] = useState<InviteStatItem[] | null>(null);
  const [invitesLoading, setInvitesLoading] = useState(false);
  const [invitesError, setInvitesError] = useState<string | null>(null);

  const range = useMemo(() => getPeriodRange(period), [period]);

  const handlePeriodChange = (next: PeriodKey) => {
    setPeriod(next);
    setVisitorsPage(1);
    setEventsPage(1);
  };

  useEffect(() => {
    setUsersPage(1);
  }, [debouncedUsersSearch]);

  useEffect(() => {
    setEventsPage(1);
  }, [debouncedEventsPath]);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((v) => v + 1);
  }, []);

  // Overview fetch + 30s auto-refresh for online badge
  useEffect(() => {
    if (tab !== 'overview') return;

    const controller = new AbortController();
    setOverviewLoading(true);
    setOverviewError(null);

    fetchOverview(range.from, range.to, token, controller.signal)
      .then((res) => {
        setOverview(res);
        setOverviewLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setOverviewError(err instanceof Error ? err.message : 'Ошибка загрузки обзора');
        setOverviewLoading(false);
      });

    const intervalId = window.setInterval(() => {
      fetchOverview(range.from, range.to, token)
        .then((res) => {
          if (!controller.signal.aborted) setOverview(res);
        })
        .catch(() => {
          // silent background refresh for online counter
        });
    }, ONLINE_REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, [tab, range.from, range.to, token, refreshTick]);

  // Visitors fetch
  useEffect(() => {
    if (tab !== 'visitors') return;

    const controller = new AbortController();
    setVisitorsLoading(true);
    setVisitorsError(null);

    fetchVisitors(range.from, range.to, visitorsPage, token, controller.signal)
      .then((res) => {
        setVisitorsData(res);
        setVisitorsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setVisitorsError(err instanceof Error ? err.message : 'Ошибка загрузки посетителей');
        setVisitorsLoading(false);
      });

    return () => controller.abort();
  }, [tab, range.from, range.to, visitorsPage, token, refreshTick]);

  // Users fetch
  useEffect(() => {
    if (tab !== 'users') return;

    const controller = new AbortController();
    setUsersLoading(true);
    setUsersError(null);

    fetchUsers(debouncedUsersSearch, usersPage, token, controller.signal)
      .then((res) => {
        setUsersData(res);
        setUsersLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setUsersError(err instanceof Error ? err.message : 'Ошибка загрузки пользователей');
        setUsersLoading(false);
      });

    return () => controller.abort();
  }, [tab, debouncedUsersSearch, usersPage, token, refreshTick]);

  // Events fetch
  useEffect(() => {
    if (tab !== 'events') return;

    const controller = new AbortController();
    setEventsLoading(true);
    setEventsError(null);

    fetchEvents(range.from, range.to, eventsPage, debouncedEventsPath, token, controller.signal)
      .then((res) => {
        setEventsData(res);
        setEventsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setEventsError(err instanceof Error ? err.message : 'Ошибка загрузки событий');
        setEventsLoading(false);
      });

    return () => controller.abort();
  }, [tab, range.from, range.to, eventsPage, debouncedEventsPath, token, refreshTick]);

  // Invites fetch
  useEffect(() => {
    if (tab !== 'invites') return;

    const controller = new AbortController();
    setInvitesLoading(true);
    setInvitesError(null);

    fetchInvites(range.from, range.to, token, controller.signal)
      .then((res) => {
        setInvitesData(res);
        setInvitesLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setInvitesError(err instanceof Error ? err.message : 'Ошибка загрузки приглашений');
        setInvitesLoading(false);
      });

    return () => controller.abort();
  }, [tab, range.from, range.to, token, refreshTick]);

  const isCurrentTabLoading =
    (tab === 'overview' && overviewLoading) ||
    (tab === 'visitors' && visitorsLoading) ||
    (tab === 'users' && usersLoading) ||
    (tab === 'events' && eventsLoading) ||
    (tab === 'invites' && invitesLoading);

  const currentTabHasData =
    (tab === 'overview' && Boolean(overview)) ||
    (tab === 'visitors' && Boolean(visitorsData)) ||
    (tab === 'users' && Boolean(usersData)) ||
    (tab === 'events' && Boolean(eventsData)) ||
    (tab === 'invites' && Boolean(invitesData));

  const currentTabError =
    tab === 'overview'
      ? overviewError
      : tab === 'visitors'
        ? visitorsError
        : tab === 'users'
          ? usersError
          : tab === 'events'
            ? eventsError
            : invitesError;

  const exportKind: ExportKind | null =
    tab === 'visitors' || tab === 'users' || tab === 'events' ? tab : null;

  const handleExportCsv = async () => {
    if (!exportKind || exporting) return;
    setExporting(true);
    setExportError(null);
    try {
      await downloadAnalyticsCsv(exportKind, range.from, range.to, token);
    } catch (err: unknown) {
      setExportError(err instanceof Error ? err.message : 'Ошибка выгрузки CSV');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 text-slate-100">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1"
            role="group"
            aria-label="Выбор периода"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handlePeriodChange(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-slate-500 tabular-nums px-1">
            {range.from === range.to ? range.from : `${range.from} — ${range.to}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'overview' && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-xs font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>
                Онлайн сейчас:{' '}
                <strong className="font-semibold tabular-nums text-emerald-200">
                  {overview ? formatNumber(overview.online) : '—'}
                </strong>
              </span>
            </div>
          )}

          {exportKind && (
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 disabled:opacity-50 transition-colors"
            >
              {exporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
              ) : (
                <Download className="w-3.5 h-3.5 text-amber-400" />
              )}
              Скачать CSV
            </button>
          )}

          <button
            type="button"
            onClick={triggerRefresh}
            disabled={isCurrentTabLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isCurrentTabLoading ? 'animate-spin text-amber-400' : ''}`}
            />
            Обновить
          </button>
        </div>
      </div>

      {exportError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-rose-200">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="text-rose-300 hover:text-rose-100"
            aria-label="Скрыть ошибку"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {currentTabError && currentTabHasData && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-rose-200">
          <span className="truncate">{currentTabError}</span>
          <button
            type="button"
            onClick={triggerRefresh}
            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 hover:bg-slate-800 font-medium shrink-0"
          >
            Повторить
          </button>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <>
          {overviewLoading && !overview ? (
            <OverviewSkeleton />
          ) : overviewError && !overview ? (
            <ErrorState message={overviewError} onRetry={triggerRefresh} />
          ) : overview ? (
            <div className="flex flex-col gap-5">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                <KpiCard
                  label="Посетители"
                  value={formatNumber(overview.totals.visitors)}
                  sublabel={`Сессий: ${formatNumber(overview.totals.sessions)}`}
                  icon={<Users className="w-4 h-4" />}
                />
                <KpiCard
                  label="Просмотры"
                  value={formatNumber(overview.totals.pageviews)}
                  icon={<Eye className="w-4 h-4" />}
                />
                <KpiCard
                  label="Регистрации"
                  value={formatNumber(overview.totals.registrations)}
                  icon={<UserPlus className="w-4 h-4" />}
                />
                <KpiCard
                  label="Заказы"
                  value={formatNumber(overview.totals.orders)}
                  icon={<ShoppingBag className="w-4 h-4" />}
                />
                <KpiCard
                  label="Оплачено"
                  value={formatNumber(overview.totals.paidOrders)}
                  icon={<CheckCircle2 className="w-4 h-4" />}
                />
                <KpiCard
                  label="Выручка"
                  value={formatCurrency(overview.totals.revenue)}
                  icon={<Banknote className="w-4 h-4 text-amber-400" />}
                  accent
                />
              </div>

              {/* Daily Chart & Funnel */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className="xl:col-span-8">
                  <DailyVisitorsOrdersChart data={overview.daily} />
                </div>
                <div className="xl:col-span-4">
                  <FunnelChart steps={overview.funnel} />
                </div>
              </div>

              {/* Breakdown Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ShareListCard
                  title="Топ страниц"
                  subtitle="По просмотрам"
                  icon={<FileText className="w-4 h-4 text-amber-400 shrink-0" />}
                  items={overview.topPages.map((p) => ({
                    key: p.path,
                    label: p.path,
                    sublabel: `уник. ${formatNumber(p.visitors)}`,
                    value: p.views,
                  }))}
                />

                <ShareListCard
                  title="Источники трафика"
                  subtitle="По уникальным посетителям"
                  icon={<Globe className="w-4 h-4 text-amber-400 shrink-0" />}
                  items={overview.sources.map((s) => ({
                    key: s.source,
                    label: s.source || 'Прямые',
                    value: s.visitors,
                  }))}
                />

                <ShareListCard
                  title="Устройства"
                  subtitle="По уникальным посетителям"
                  icon={<Monitor className="w-4 h-4 text-amber-400 shrink-0" />}
                  items={overview.devices.map((d) => ({
                    key: d.device,
                    label: formatDeviceLabel(d.device),
                    value: d.visitors,
                  }))}
                />

                <ShareListCard
                  title="Города и страны"
                  subtitle="География посетителей"
                  icon={<MapPin className="w-4 h-4 text-amber-400 shrink-0" />}
                  items={overview.countries.map((c, idx) => ({
                    key: `${c.country}-${c.city}-${idx}`,
                    label: formatLocation(c.city, c.country),
                    value: c.visitors,
                  }))}
                />
              </div>
            </div>
          ) : (
            <EmptyState title="Данные аналитики отсутствуют" />
          )}
        </>
      )}

      {/* TAB: VISITORS */}
      {tab === 'visitors' && (
        <>
          {visitorsLoading && !visitorsData ? (
            <TableSkeleton />
          ) : visitorsError && !visitorsData ? (
            <ErrorState message={visitorsError} onRetry={triggerRefresh} />
          ) : !visitorsData || visitorsData.items.length === 0 ? (
            <EmptyState
              title="Посетителей за выбранный период нет"
              description="Попробуйте увеличить период или обновить данные"
            />
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-800">
                {visitorsData.items.map((item) => {
                  const clickable = item.userId !== null;
                  return (
                    <div
                      key={item.visitorId}
                      onClick={() => {
                        if (item.userId !== null) setSelectedUserId(item.userId);
                      }}
                      className={`p-4 flex flex-col gap-2.5 ${
                        clickable ? 'cursor-pointer active:bg-slate-800/60' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs text-slate-300" title={item.visitorId}>
                              {shortenId(item.visitorId, 10)}
                            </span>
                            {clickable && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-semibold">
                                Профиль
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-100 truncate mt-0.5">
                            {item.email || 'Гость'}
                          </p>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <div className="text-xs font-semibold text-slate-100">
                            {formatNumber(item.pageviews)} просм.
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatNumber(item.sessions)} сесс.
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                        <div className="truncate">
                          Источник:{' '}
                          <span className="text-slate-200">{item.source || 'Прямые'}</span>
                        </div>
                        <div className="truncate text-right">
                          {formatLocation(item.city, item.country)}
                        </div>
                        <div className="truncate">
                          {formatDeviceLabel(item.device)}
                          {item.browser ? ` · ${item.browser}` : ''}
                        </div>
                        <div className="truncate text-right tabular-nums">
                          {formatDateTime(item.lastSeen)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4 font-semibold">Посетитель / Email</th>
                      <th className="py-3.5 px-4 font-semibold">Источник</th>
                      <th className="py-3.5 px-4 font-semibold">Устройство / ОС</th>
                      <th className="py-3.5 px-4 font-semibold">Локация</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Сессии / Просм.</th>
                      <th className="py-3.5 px-4 font-semibold">Первый визит</th>
                      <th className="py-3.5 px-4 font-semibold">Последний визит</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {visitorsData.items.map((item) => {
                      const clickable = item.userId !== null;
                      return (
                        <tr
                          key={item.visitorId}
                          onClick={() => {
                            if (item.userId !== null) setSelectedUserId(item.userId);
                          }}
                          className={`transition-colors ${
                            clickable
                              ? 'cursor-pointer hover:bg-slate-800/50'
                              : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className="font-mono text-[11px] text-slate-400"
                                title={item.visitorId}
                              >
                                {shortenId(item.visitorId, 10)}
                              </span>
                              {clickable && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-semibold">
                                  <User className="w-2.5 h-2.5" />
                                  #{item.userId}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-200 font-medium mt-0.5">
                              {item.email || 'Гость'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-300">{item.source || 'Прямые'}</td>
                          <td className="py-3 px-4 text-slate-300">
                            <div>{formatDeviceLabel(item.device)}</div>
                            <div className="text-[11px] text-slate-500">
                              {[item.browser, item.os].filter(Boolean).join(' · ') || '—'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-300">
                            {formatLocation(item.city, item.country)}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums">
                            <span className="font-semibold text-slate-100">
                              {formatNumber(item.sessions)}
                            </span>
                            <span className="text-slate-500"> / </span>
                            <span className="text-slate-300">{formatNumber(item.pageviews)}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                            {formatDateTime(item.firstSeen)}
                          </td>
                          <td className="py-3 px-4 text-slate-200 tabular-nums whitespace-nowrap">
                            {formatDateTime(item.lastSeen)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={visitorsData.page || visitorsPage}
                total={visitorsData.total}
                size={visitorsData.size || DEFAULT_PAGE_SIZE}
                onPageChange={setVisitorsPage}
              />
            </div>
          )}
        </>
      )}

      {/* TAB: USERS */}
      {tab === 'users' && (
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={usersSearchInput}
              onChange={(e) => setUsersSearchInput(e.target.value)}
              placeholder="Поиск по email или имени..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-800 bg-slate-900/80 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
            {usersSearchInput && (
              <button
                type="button"
                onClick={() => setUsersSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
                aria-label="Очистить поиск"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {usersLoading && !usersData ? (
            <TableSkeleton />
          ) : usersError && !usersData ? (
            <ErrorState message={usersError} onRetry={triggerRefresh} />
          ) : !usersData || usersData.items.length === 0 ? (
            <EmptyState
              title="Пользователи не найдены"
              description={
                debouncedUsersSearch
                  ? 'Попробуйте изменить поисковый запрос'
                  : 'Список пользователей пуст'
              }
            />
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-800">
                {usersData.items.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUserId(u.id)}
                    className="w-full text-left p-4 flex flex-col gap-2.5 hover:bg-slate-800/40 active:bg-slate-800/60 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-100 truncate">{u.email}</p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{u.name || '—'}</p>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          u.googleId
                            ? 'bg-sky-500/15 text-sky-300 border-sky-500/25'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {u.googleId ? 'Google' : 'Почта'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 tabular-nums">
                      <div>
                        Заказов: <span className="text-slate-200 font-medium">{formatNumber(u.ordersCount)}</span>
                      </div>
                      <div className="text-right">
                        Оплачено:{' '}
                        <span className="text-amber-400 font-semibold">
                          {formatCurrency(u.paidSum)}
                        </span>
                      </div>
                      <div>Рег.: {formatDateOnly(u.createdAt)}</div>
                      <div className="text-right">
                        Визит: {u.lastSeen ? formatDateTime(u.lastSeen) : '—'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4 font-semibold">Email</th>
                      <th className="py-3.5 px-4 font-semibold">Имя</th>
                      <th className="py-3.5 px-4 font-semibold">Вход</th>
                      <th className="py-3.5 px-4 font-semibold">Регистрация</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Заказов</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Оплачено</th>
                      <th className="py-3.5 px-4 font-semibold">Последний визит</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {usersData.items.map((u) => (
                      <tr
                        key={u.id}
                        onClick={() => setSelectedUserId(u.id)}
                        className="cursor-pointer hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-slate-100">{u.email}</td>
                        <td className="py-3 px-4 text-slate-300">{u.name || '—'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                              u.googleId
                                ? 'bg-sky-500/15 text-sky-300 border-sky-500/25'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {!u.googleId && <Mail className="w-3 h-3" />}
                            {u.googleId ? 'Google' : 'Почта'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDateOnly(u.createdAt)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-slate-200 tabular-nums">
                          {formatNumber(u.ordersCount)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-amber-400 tabular-nums whitespace-nowrap">
                          {formatCurrency(u.paidSum)}
                        </td>
                        <td className="py-3 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                          {u.lastSeen ? formatDateTime(u.lastSeen) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={usersData.page || usersPage}
                total={usersData.total}
                size={usersData.size || DEFAULT_PAGE_SIZE}
                onPageChange={setUsersPage}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB: EVENTS */}
      {tab === 'events' && (
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={eventsPathInput}
              onChange={(e) => setEventsPathInput(e.target.value)}
              placeholder="Фильтр по пути, например /editor или /invite..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-800 bg-slate-900/80 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
            {eventsPathInput && (
              <button
                type="button"
                onClick={() => setEventsPathInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
                aria-label="Сбросить фильтр по пути"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {eventsLoading && !eventsData ? (
            <TableSkeleton />
          ) : eventsError && !eventsData ? (
            <ErrorState message={eventsError} onRetry={triggerRefresh} />
          ) : !eventsData || eventsData.items.length === 0 ? (
            <EmptyState
              title="События просмотров не найдены"
              description="Попробуйте изменить фильтр по пути или выбрать другой период"
            />
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-800">
                {eventsData.items.map((ev) => (
                  <div key={String(ev.id)} className="p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-slate-100 break-all">
                        {ev.path}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                        {formatDateTime(ev.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      {ev.userId !== null ? (
                        <button
                          type="button"
                          onClick={() => setSelectedUserId(ev.userId)}
                          className="text-amber-400 hover:text-amber-300 font-medium truncate"
                        >
                          {ev.email || `Пользователь #${ev.userId}`}
                        </button>
                      ) : (
                        <span className="font-mono text-slate-400">
                          Гость ({shortenId(ev.visitorId, 8)})
                        </span>
                      )}
                      <span className="text-slate-400">{formatLocation(ev.city, ev.country)}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>
                        {[formatDeviceLabel(ev.device), ev.browser, ev.os]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                      {ev.referrer && (
                        <span className="truncate max-w-[180px]" title={ev.referrer}>
                          {ev.referrer}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4 font-semibold">Время</th>
                      <th className="py-3.5 px-4 font-semibold">Путь</th>
                      <th className="py-3.5 px-4 font-semibold">Пользователь</th>
                      <th className="py-3.5 px-4 font-semibold">Referrer</th>
                      <th className="py-3.5 px-4 font-semibold">Устройство</th>
                      <th className="py-3.5 px-4 font-semibold">Локация</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {eventsData.items.map((ev) => (
                      <tr key={String(ev.id)} className="hover:bg-slate-800/35 transition-colors">
                        <td className="py-3 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {formatDateTime(ev.createdAt)}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-100 max-w-[260px] truncate" title={ev.path}>
                          {ev.path}
                        </td>
                        <td className="py-3 px-4">
                          {ev.userId !== null ? (
                            <button
                              type="button"
                              onClick={() => setSelectedUserId(ev.userId)}
                              className="text-amber-400 hover:text-amber-300 font-medium text-left"
                            >
                              {ev.email || `#${ev.userId}`}
                            </button>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-400" title={ev.visitorId}>
                              {shortenId(ev.visitorId, 10)}
                            </span>
                          )}
                        </td>
                        <td
                          className="py-3 px-4 text-slate-400 max-w-[200px] truncate"
                          title={ev.referrer || undefined}
                        >
                          {ev.referrer || '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          <div>{formatDeviceLabel(ev.device)}</div>
                          <div className="text-[11px] text-slate-500">
                            {[ev.browser, ev.os].filter(Boolean).join(' · ') || '—'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                          {formatLocation(ev.city, ev.country)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={eventsData.page || eventsPage}
                total={eventsData.total}
                size={eventsData.size || DEFAULT_PAGE_SIZE}
                onPageChange={setEventsPage}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB: INVITES */}
      {tab === 'invites' && (
        <>
          {invitesLoading && !invitesData ? (
            <TableSkeleton />
          ) : invitesError && !invitesData ? (
            <ErrorState message={invitesError} onRetry={triggerRefresh} />
          ) : !invitesData || invitesData.length === 0 ? (
            <EmptyState
              title="Нет открытий приглашений за период"
              description="Когда гости будут открывать ссылки /invite/..., здесь появится статистика"
            />
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-800">
                {invitesData.map((inv) => {
                  const totalDevices =
                    (inv.devices?.mobile || 0) +
                    (inv.devices?.desktop || 0) +
                    (inv.devices?.tablet || 0);
                  const mobileShare =
                    totalDevices > 0
                      ? Math.round(((inv.devices?.mobile || 0) / totalDevices) * 100)
                      : 0;

                  return (
                    <div key={inv.orderId} className="p-4 flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-amber-400" title={inv.orderId}>
                              #{shortenId(inv.orderId, 8)}
                            </span>
                            <a
                              href={`/invite/${inv.orderId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-slate-200"
                              title="Открыть приглашение"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                          <p className="text-xs text-slate-300 truncate mt-0.5">
                            {inv.ownerEmail || 'Без владельца'}
                          </p>
                        </div>

                        <div className="text-right tabular-nums shrink-0">
                          <div className="text-xs font-semibold text-slate-100">
                            {formatNumber(inv.opens)} откр.
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {formatNumber(inv.uniqueVisitors)} уник.
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                          Мобильные: <strong className="text-slate-200">{mobileShare}%</strong>
                        </span>
                        <span className="tabular-nums">{formatDateTime(inv.lastOpen)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4 font-semibold">ID заказа</th>
                      <th className="py-3.5 px-4 font-semibold">Владелец</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Открытий</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Уникальных</th>
                      <th className="py-3.5 px-4 font-semibold">Последнее открытие</th>
                      <th className="py-3.5 px-4 font-semibold">Доля мобильных</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {invitesData.map((inv) => {
                      const mobileCount = inv.devices?.mobile || 0;
                      const desktopCount = inv.devices?.desktop || 0;
                      const tabletCount = inv.devices?.tablet || 0;
                      const totalDevices = mobileCount + desktopCount + tabletCount;
                      const mobileShare =
                        totalDevices > 0 ? Math.round((mobileCount / totalDevices) * 100) : 0;

                      return (
                        <tr key={inv.orderId} className="hover:bg-slate-800/35 transition-colors">
                          <td className="py-3 px-4">
                            <div className="inline-flex items-center gap-2">
                              <span className="font-mono text-amber-400 font-medium" title={inv.orderId}>
                                {shortenId(inv.orderId, 8)}
                              </span>
                              <a
                                href={`/invite/${inv.orderId}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-500 hover:text-slate-200 transition-colors"
                                title="Открыть страницу приглашения"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-200">{inv.ownerEmail || '—'}</div>
                            {inv.templateId !== null && (
                              <div className="text-[11px] text-slate-500">
                                Шаблон #{inv.templateId}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-slate-100 tabular-nums">
                            {formatNumber(inv.opens)}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-300 tabular-nums">
                            {formatNumber(inv.uniqueVisitors)}
                          </td>
                          <td className="py-3 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                            {formatDateTime(inv.lastOpen)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5 min-w-[130px]">
                              <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-amber-500"
                                  style={{ width: `${mobileShare}%` }}
                                />
                              </div>
                              <span
                                className="tabular-nums font-medium text-slate-200 w-9 text-right"
                                title={`Моб: ${mobileCount}, Десктоп: ${desktopCount}, Планшет: ${tabletCount}`}
                              >
                                {mobileShare}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* User Profile Slide-over Drawer */}
      <UserProfileDrawer
        userId={selectedUserId}
        token={token}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}
