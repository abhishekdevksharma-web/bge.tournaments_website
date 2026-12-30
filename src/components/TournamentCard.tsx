import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Download,
  ExternalLink,
  LoaderCircle,
  Trophy,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { registerForTournament } from '../api';
import type { Locale, Tournament } from '../types';
import { copy } from '../copy';

const APK_URL =
  'https://github.com/abhishekdevksharma-web/bge-arena-apk/releases/download/v1.0/BGE-Arena-v1.2.1.apk';
const WEB_APP_URL = 'https://app.bgetournament.online';

const UI_LABELS = {
  en: {
    closed: 'Closed',
    regClosed: 'Registration Closed',
    liveNow: 'Live Now',
    free: 'Free',
    left: 'left',
    fillingFast: 'Filling fast',
    nextUp: 'Next',
    prevUp: 'Prev',
    viewRules: 'Rules',
    nameError: 'Please enter a valid full name (at least 2 characters).',
    retry: 'Retry',
  },
  hi: {
    closed: 'बंद',
    regClosed: 'रजिस्ट्रेशन बंद',
    liveNow: 'मैच लाइव',
    free: 'मुफ़्त',
    left: 'बाकी',
    fillingFast: 'तेज़ी से भर रहा है',
    nextUp: 'अगला',
    prevUp: 'पिछला',
    viewRules: 'नियम',
    nameError: 'कृपया सही पूरा नाम लिखें (कम से कम 2 अक्षर)।',
    retry: 'दोबारा कोशिश करें',
  },
} as const;

function getUiLabels(locale: Locale) {
  return locale === 'hi' ? UI_LABELS.hi : UI_LABELS.en;
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(value: string | null, locale: Locale) {
  const date = parseDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatTimeLeft(endDate: Date | null, nowMs: number, locale: Locale) {
  if (!endDate) return null;
  const diffMs = endDate.getTime() - nowMs;
  if (diffMs <= 0) return null;

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return {
      label: locale === 'hi' ? `${days} दिन ${hours} घं.` : `${days}d ${hours}h left`,
      urgent: days <= 2,
    };
  }
  if (hours > 0) {
    return {
      label: locale === 'hi' ? `${hours} घं. ${minutes} मि.` : `${hours}h ${minutes}m left`,
      urgent: true,
    };
  }
  return {
    label: locale === 'hi' ? `${Math.max(1, minutes)} मि. बाकी` : `${Math.max(1, minutes)}m left`,
    urgent: true,
  };
}

function formatEntryFee(amount: number, locale: Locale) {
  if (amount <= 0) return getUiLabels(locale).free;
  return `₹${amount.toLocaleString('en-IN')}`;
}

type TournamentCardProps = {
  tournament: Tournament;
  locale: Locale;
  nowMs?: number;
};

export function TournamentCard({ tournament, locale, nowMs }: TournamentCardProps) {
  const text = copy[locale];
  const ui = getUiLabels(locale);
  const currentNow = nowMs ?? Date.now();

  const [view, setView] = useState<'details' | 'form' | 'success'>('details');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const endDate = parseDate(tournament.registrationEndsAt);
  const isLive = tournament.phase === 'LIVE';
  const spotsRemaining = Math.max(0, tournament.capacity - tournament.registered);
  const isFull = spotsRemaining === 0;
  const isExpired = Boolean(endDate && endDate.getTime() <= currentNow);
  const closedForRegistration = isLive || isFull || isExpired;

  const fillPercent =
    tournament.capacity > 0
      ? Math.min(100, Math.round((tournament.registered / tournament.capacity) * 100))
      : 0;
  const timeLeft = !closedForRegistration ? formatTimeLeft(endDate, currentNow, locale) : null;
  const isAlmostFull = !closedForRegistration && (fillPercent >= 80 || spotsRemaining <= 5);

  const ctaLabel = isLive
    ? ui.liveNow
    : isFull
      ? text.full
      : isExpired
        ? ui.regClosed
        : text.register;

  const statusBadge = isLive ? (
    <span className="status-pill status-live shrink-0">
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {text.live}
    </span>
  ) : isExpired || isFull ? (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-400/25 bg-slate-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      {isFull ? text.full : ui.closed}
    </span>
  ) : (
    <span className="status-pill status-open shrink-0">
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {text.open}
    </span>
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const rawPhone = phone.trim().replace(/[\s()-]/g, '');
    const normalizedPhone = rawPhone.startsWith('+') ? rawPhone : `+91${rawPhone}`;
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError(ui.nameError);
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError(text.phoneError);
      return;
    }
    if (!termsAccepted) return;

    setError('');
    setIsSubmitting(true);

    try {
      const result = await registerForTournament({
        tournamentId: tournament.id,
        fullName: trimmedName,
        phone: normalizedPhone,
        email: trimmedEmail,
        termsAccepted,
      });
      if (result.status === 'ACCOUNT_EXISTS') {
        window.location.assign(`${WEB_APP_URL}/login`);
        return;
      }
      setFullName('');
      setPhone('+91');
      setEmail('');
      setTermsAccepted(false);
      setView('success');
    } catch (registrationError) {
      setError(
        registrationError instanceof Error ? registrationError.message : text.apiError,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function returnToDetails() {
    setView('details');
    setError('');
  }

  return (
    <article
      className="tournament-panel flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel/95 text-left shadow-2xl"
      aria-label={tournament.title}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-6">
        {view === 'details' ? (
          <div className="flex min-w-0 items-center gap-2.5">
            {statusBadge}
            <span className="truncate text-xs font-semibold uppercase tracking-wide text-gold">
              {tournament.game} <span className="text-white/35">•</span> {tournament.format}
            </span>
          </div>
        ) : (
          <button
            className="inline-flex min-h-9 items-center gap-2 rounded-lg pr-2 text-sm text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            onClick={returnToDetails}
            type="button"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {text.back}
          </button>
        )}

        {view === 'details' ? (
          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/[0.09] text-gold sm:flex">
            <Trophy size={18} aria-hidden="true" />
          </span>
        ) : (
          statusBadge
        )}
      </div>

      {/* Details View */}
      {view === 'details' && (
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <h3 className="font-sans text-xl font-bold leading-snug text-white sm:text-[1.45rem]">
            {tournament.title}
          </h3>

          {/* Single Schedule + Urgency Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/20 bg-slate-400/10 px-3 py-1 text-slate-200 tabular-nums">
              <Clock3 size={12} aria-hidden="true" className="text-slate-400" />
              {text.closes}: {formatDate(tournament.registrationEndsAt, locale)}
            </span>

            {timeLeft && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 tabular-nums ${
                  timeLeft.urgent
                    ? 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                    : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                {timeLeft.label}
              </span>
            )}
          </div>

          {/* 3-Column Metrics */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <Metric
              icon={<Trophy size={17} aria-hidden="true" />}
              label={text.prizePool}
              value={`₹${tournament.prizePool.toLocaleString('en-IN')}`}
              hint={text.totalPool}
            />
            <Metric
              icon={<Ticket size={17} aria-hidden="true" />}
              label={text.entryFee}
              value={formatEntryFee(tournament.entryFee, locale)}
              hint={tournament.format === 'Squad' ? text.perSquad : text.perEntry}
            />
            <div className="min-w-0 rounded-xl border border-line bg-slate-900/50 p-3">
              <span className="mb-2 block text-gold">
                <Users size={17} aria-hidden="true" />
              </span>
              <p className="truncate text-[9px] font-medium uppercase tracking-wide text-slate-400 sm:text-[10px]">
                {text.slots}
              </p>
              <p className="mt-1 truncate text-base font-bold text-white tabular-nums sm:text-lg">
                {tournament.registered} / {tournament.capacity}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isFull
                        ? 'bg-red-400'
                        : isAlmostFull
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
                <span className="shrink-0 text-[9px] font-medium text-slate-400 tabular-nums sm:text-[10px]">
                  {spotsRemaining} {ui.left}
                </span>
              </div>
            </div>
          </div>

          {/* Sticky Footer pinned to bottom for equal-height slides */}
          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
              <span className="inline-flex min-w-0 items-center gap-2 text-slate-200">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    closedForRegistration
                      ? 'bg-slate-500'
                      : isAlmostFull
                        ? 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'
                        : 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                  }`}
                />
                <span className="truncate">
                  {closedForRegistration
                    ? ctaLabel
                    : isAlmostFull
                      ? `${ui.fillingFast} · ${spotsRemaining} ${ui.left}`
                      : `${spotsRemaining} ${text.remaining}`}
                </span>
              </span>
              <span className="shrink-0 text-right text-slate-400">
                {text.directRegistration}
              </span>
            </div>

            <button
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-500 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_26px_rgba(16,185,129,0.16)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-300 disabled:shadow-none"
              disabled={closedForRegistration}
              onClick={() => setView('form')}
              type="button"
            >
              {ctaLabel}
              {!closedForRegistration && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      )}

      {/* Quick Registration Form View */}
      {view === 'form' && (
        <form
          aria-busy={isSubmitting}
          className="flex flex-1 flex-col p-5 sm:p-6"
          onSubmit={handleSubmit}
        >
          <div className="mb-5">
            <span className="mb-2 inline-flex max-w-full rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
              <span className="truncate">{tournament.title}</span>
            </span>
            <h3 className="font-display text-2xl font-semibold text-white">
              {text.quickRegistration}
            </h3>
            <p className="mt-1 text-sm text-slate-400">{text.formSubtitle}</p>
          </div>

          <label
            className="mb-4 block text-xs font-medium text-slate-300"
            htmlFor={`name-${tournament.id}`}
          >
            {text.fullName}
            <input
              autoComplete="name"
              className="form-input mt-1.5"
              id={`name-${tournament.id}`}
              maxLength={60}
              minLength={2}
              onChange={(event) => {
                setFullName(event.target.value);
                if (error) setError('');
              }}
              placeholder={text.namePlaceholder}
              required
              value={fullName}
            />
          </label>

          <label
            className="mb-4 block text-xs font-medium text-slate-300"
            htmlFor={`phone-${tournament.id}`}
          >
            {text.phoneNumber}
            <input
              autoComplete="tel"
              className="form-input mt-1.5"
              id={`phone-${tournament.id}`}
              inputMode="tel"
              maxLength={25}
              onChange={(event) => {
                setPhone(event.target.value);
                if (error) setError('');
              }}
              placeholder={text.phonePlaceholder}
              required
              type="tel"
              value={phone}
            />
          </label>

          <label
            className="mb-4 block text-xs font-medium text-slate-300"
            htmlFor={`email-${tournament.id}`}
          >
            {text.emailAddress}
            <input
              autoCapitalize="none"
              autoComplete="email"
              className="form-input mt-1.5"
              id={`email-${tournament.id}`}
              inputMode="email"
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
              }}
              placeholder={text.emailPlaceholder}
              required
              spellCheck={false}
              type="email"
              value={email}
            />
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-400">
            <input
              checked={termsAccepted}
              className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500"
              onChange={(event) => setTermsAccepted(event.target.checked)}
              required
              type="checkbox"
            />
            <span>
              {text.terms}{' '}
              <a
                className="text-emerald-300 underline decoration-emerald-300/40 underline-offset-2 hover:text-emerald-200"
                href="#player-rules"
                onClick={(event) => event.stopPropagation()}
              >
                {ui.viewRules} ↗
              </a>
            </span>
          </label>

          {error && (
            <p
              className="mt-3 rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-200"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="mt-auto flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-500 px-4 py-3 text-sm font-bold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting || !termsAccepted}
            type="submit"
            style={{ marginTop: 20 }}
          >
            {isSubmitting ? <LoaderCircle className="animate-spin" size={17} /> : text.submit}
            {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>
      )}

      {/* Success View */}
      {view === 'success' && (
        <div className="flex min-h-[390px] flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-8">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-400/70 bg-emerald-400/10 text-emerald-300 shadow-[0_0_38px_rgba(52,211,153,0.15)]">
            <Check size={30} aria-hidden="true" />
          </span>
          <h3 className="font-display text-2xl font-semibold text-white">{text.submitted}</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            {text.successSubtitle}
          </p>
          <div className="mt-6 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-xs font-medium text-slate-300">
            {tournament.title}
          </div>
          <a
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-500 px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
            href={`${WEB_APP_URL}/login`}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink size={16} aria-hidden="true" />
            {text.openWebApp}
          </a>
          <a
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.08]"
            download="BGE-Arena-2.1.apk"
            href={APK_URL}
          >
            <Download size={16} aria-hidden="true" />
            {text.downloadApk}
          </a>
          <button
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm text-slate-400 underline underline-offset-4 transition hover:text-white"
            onClick={returnToDetails}
            type="button"
          >
            <X size={14} aria-hidden="true" />
            {text.done}
          </button>
        </div>
      )}
    </article>
  );
}

function Metric({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-slate-900/50 p-3">
      <span className="mb-2 block text-gold">{icon}</span>
      <p className="truncate text-[9px] font-medium uppercase tracking-wide text-slate-400 sm:text-[10px]">
        {label}
      </p>
      <p className="mt-1 truncate text-base font-bold text-white tabular-nums sm:text-lg">
        {value}
      </p>
      <p className="mt-0.5 truncate text-[9px] text-slate-500 sm:text-[10px]">{hint}</p>
    </div>
  );
}

type TournamentCarouselProps = {
  tournaments: Tournament[];
  loading: boolean;
  error: boolean;
  locale: Locale;
  onRetry?: () => void;
};

export function TournamentCarousel({
  tournaments,
  loading,
  error,
  locale,
  onRetry,
}: TournamentCarouselProps) {
  const text = copy[locale];
  const ui = getUiLabels(locale);
  const [activeIndex, setActiveIndex] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const count = tournaments.length;
  const safeActiveIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => {
      window.clearInterval(timer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function moveTo(index: number) {
    const nextIndex = Math.max(0, Math.min(index, count - 1));
    const track = trackRef.current;
    const slide = track?.children.item(nextIndex) as HTMLElement | null;
    if (!track || !slide) return;

    const trackBounds = track.getBoundingClientRect();
    const slideBounds = slide.getBoundingClientRect();

    track.scrollTo({
      left:
        track.scrollLeft +
        slideBounds.left +
        slideBounds.width / 2 -
        trackBounds.left -
        trackBounds.width / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
    setActiveIndex(nextIndex);
  }

  function handleScroll() {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track) return;

      const trackBounds = track.getBoundingClientRect();
      const trackCenter = trackBounds.left + trackBounds.width / 2;
      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;

      Array.from(track.children).forEach((slide, index) => {
        const bounds = slide.getBoundingClientRect();
        const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      setActiveIndex((prev) => (prev === nearestIndex ? prev : nearestIndex));
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveTo(safeActiveIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveTo(safeActiveIndex - 1);
    }
  }

  const previewIndex =
    count > 1 ? (safeActiveIndex < count - 1 ? safeActiveIndex + 1 : safeActiveIndex - 1) : -1;
  const previewTournament = previewIndex >= 0 ? tournaments[previewIndex] : null;
  const previewIsNext = previewIndex > safeActiveIndex;
  const previewSpotsLeft = previewTournament
    ? Math.max(0, previewTournament.capacity - previewTournament.registered)
    : 0;

  return (
    <div className="relative">
      {/* Header + Counter + High-Contrast Arrows */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate font-display text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 align-middle shadow-[0_0_10px_#34d399]" />
            {text.tournaments}
          </h2>
          {count > 1 && (
            <span
              aria-live="polite"
              className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-slate-200 tabular-nums"
            >
              {String(safeActiveIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          )}
        </div>

        {count > 1 && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              aria-label={text.previous}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/10 text-emerald-300 transition hover:border-emerald-400/70 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.03] disabled:text-slate-600"
              disabled={safeActiveIndex === 0}
              onClick={() => moveTo(safeActiveIndex - 1)}
              type="button"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button
              aria-label={text.next}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/10 text-emerald-300 transition hover:border-emerald-400/70 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.03] disabled:text-slate-600"
              disabled={safeActiveIndex >= count - 1}
              onClick={() => moveTo(safeActiveIndex + 1)}
              type="button"
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Clickable Segmented Progress Bar */}
      {!loading && !error && count > 1 && (
        <div
          aria-label={`Tournament ${safeActiveIndex + 1} of ${count}`}
          className="mb-3 flex gap-1.5"
        >
          {tournaments.map((tournament, index) => (
            <button
              aria-current={safeActiveIndex === index ? 'true' : undefined}
              aria-label={`${text.tournaments} ${index + 1}: ${tournament.title}`}
              className={`h-1.5 flex-1 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                safeActiveIndex === index
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                  : 'bg-white/15 hover:bg-white/30'
              }`}
              key={tournament.id}
              onClick={() => moveTo(index)}
              type="button"
            />
          ))}
        </div>
      )}

      {loading ? (
        <div className="tournament-panel flex min-h-[420px] items-center justify-center rounded-2xl border border-white/10 bg-panel/90 p-8 text-sm text-slate-400">
          <LoaderCircle className="mr-2 animate-spin text-emerald-400" size={18} />
          {text.loading}
        </div>
      ) : error ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-panel/90 p-8 text-center">
          <p className="max-w-xs text-sm leading-relaxed text-slate-300">{text.loadError}</p>
          {onRetry && (
            <button
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              onClick={onRetry}
              type="button"
            >
              {ui.retry}
            </button>
          )}
        </div>
      ) : count === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-panel/90 p-8 text-center">
          <Trophy className="mb-3 text-gold" size={28} aria-hidden="true" />
          <p className="max-w-xs text-sm leading-relaxed text-slate-300">{text.noTournaments}</p>
        </div>
      ) : (
        <>
          <div
            aria-label={text.tournaments}
            aria-roledescription="carousel"
            className="carousel-track flex snap-x snap-mandatory items-stretch overflow-x-auto rounded-2xl [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 [&::-webkit-scrollbar]:hidden"
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            ref={trackRef}
            role="region"
            tabIndex={0}
          >
            {tournaments.map((tournament, index) => (
              <div
                aria-label={`${index + 1} of ${count}`}
                aria-roledescription="slide"
                className="carousel-slide flex w-full shrink-0 snap-center flex-col"
                key={tournament.id}
                role="group"
              >
                <TournamentCard locale={locale} nowMs={nowMs} tournament={tournament} />
              </div>
            ))}
          </div>

          {/* Clickable Next / Prev Preview Bar */}
          {previewTournament && (
            <button
              className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-panel/80 px-3.5 py-2.5 text-left transition hover:border-emerald-400/40 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              onClick={() => moveTo(previewIndex)}
              type="button"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    previewIsNext
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 bg-white/[0.06] text-slate-300'
                  }`}
                >
                  {previewIsNext ? ui.nextUp : ui.prevUp}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {previewTournament.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-400 tabular-nums">
                    ₹{previewTournament.prizePool.toLocaleString('en-IN')} ·{' '}
                    {formatEntryFee(previewTournament.entryFee, locale)} · {previewSpotsLeft}{' '}
                    {ui.left}
                  </p>
                </div>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
                {previewIsNext ? (
                  <ArrowRight size={15} aria-hidden="true" />
                ) : (
                  <ArrowLeft size={15} aria-hidden="true" />
                )}
              </span>
            </button>
          )}

          {count > 1 && (
            <p className="mt-2 text-center text-[11px] text-slate-500">{text.swipe}</p>
          )}
        </>
      )}
    </div>
  );
}