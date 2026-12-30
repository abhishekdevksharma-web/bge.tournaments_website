import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  Download,
  ExternalLink,
  Languages,
  Menu,
  Trophy,
  UserRoundPlus,
  X,
} from 'lucide-react';
import { getTournaments } from './api';
import { TournamentCarousel } from './components/TournamentCard';
import { copy } from './copy';
import type { Locale, Tournament } from './types';

const APK_URL =
  'https://github.com/abhishekdevksharma-web/bge-arena-apk/releases/download/v1.0/BGE-Arena-v1.2.1.apk';
const WEB_APP_URL = 'https://app.bgetournament.online';

const steps = [
  { icon: '01', title: 'stepOneTitle', body: 'stepOneText' },
  { icon: '02', title: 'stepTwoTitle', body: 'stepTwoText' },
  { icon: '03', title: 'stepThreeTitle', body: 'stepThreeText' },
] as const;

function App() {
  const [locale, setLocale] = useState<Locale>('en');
  const [menuOpen, setMenuOpen] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const text = copy[locale];

  useEffect(() => {
    const controller = new AbortController();

    getTournaments(controller.signal)
      .then(({ tournaments: items }) => setTournaments(items))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setHasLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function toggleLocale() {
    setLocale((current) => (current === 'en' ? 'hi' : 'en'));
    document.documentElement.lang = locale === 'en' ? 'hi' : 'en';
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-obsidian text-white">
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
          <a aria-label="Battleground Esports home" className="flex shrink-0 items-center" href="#top" onClick={closeMenu}>
            <img
              alt="Battleground Esports"
              className="h-10 w-auto object-contain drop-shadow-[0_0_16px_rgba(255,145,0,0.25)] sm:h-11"
              height="44"
              src="./assets/navbar-icon.png"
              width="54"
            />
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-slate-300 lg:flex" aria-label="Main navigation">
            <a className="transition hover:text-white" href="#how-to-join">{text.navJoin}</a>
            <a className="transition hover:text-white" href="#player-rules">{text.navRules}</a>
            <a className="transition hover:text-white" href="#tournaments">{text.navTournaments}</a>
            <a className="transition hover:text-white" href="#footer">{text.navAbout}</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white transition hover:bg-emerald-500 sm:gap-2 sm:px-5 sm:text-[13px]"
              download="BGE-Arena-v1.2.1apk"
              href={APK_URL}
            >
              <span className="sm:hidden">{text.mobileDownload}</span>
              <span className="hidden sm:inline">{text.download}</span>
              <ArrowDownToLine size={15} aria-hidden="true" />
            </a>
            <a
              className="web-app-link inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold text-slate-100 sm:gap-2 sm:px-4 sm:text-[13px]"
              href={WEB_APP_URL}
              rel="noreferrer"
              target="_blank"
            >
              {text.webApp}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button
              aria-label="Switch language"
              className="hidden min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 sm:inline-flex"
              onClick={toggleLocale}
              type="button"
            >
              <Languages size={15} aria-hidden="true" />
              {locale.toUpperCase()}
            </button>
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-200 lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-white/[0.07] bg-[#0c0f14] px-4 py-3 text-sm text-slate-300 lg:hidden" aria-label="Mobile navigation">
            {[
              [text.navJoin, '#how-to-join'],
              [text.navRules, '#player-rules'],
              [text.navTournaments, '#tournaments'],
              [text.navAbout, '#footer'],
            ].map(([label, href]) => (
              <a className="block rounded-lg px-3 py-3 transition hover:bg-white/5 hover:text-white" href={href} key={href} onClick={closeMenu}>
                {label}
              </a>
            ))}
            <button
              className="mt-2 inline-flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-3 text-left text-xs font-semibold text-emerald-300"
              onClick={toggleLocale}
              type="button"
            >
              <Languages size={15} aria-hidden="true" />
              {locale === 'en' ? 'हिंदी' : 'English'}
            </button>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="arena-grid relative overflow-hidden border-b border-white/[0.05]">
          <div className="pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-amber-600/10 blur-[130px]" />
          <div className="pointer-events-none absolute right-[14%] top-20 h-96 w-96 rounded-full bg-emerald-600/10 blur-[140px]" />
          <div className="hero-shade pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-[1360px] items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:py-20">
            <div className="z-10 min-w-0 text-center lg:col-span-6 lg:text-left">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-200 sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                {text.badge}
              </span>
              <h1 className="font-display text-[3.4rem] font-bold uppercase leading-[0.93] tracking-tight sm:text-7xl lg:text-[4.7rem] xl:text-[5rem]">
                <span className="headline-white block">{text.headlineOne}</span>
                <span className="headline-orange block sm:whitespace-nowrap">{text.headlineTwo}</span>
              </h1>
              <p className="mx-auto mt-5 max-w-[450px] text-sm leading-relaxed text-slate-400 sm:text-base lg:mx-0">
                {text.tagline}
              </p>

              <div className="mx-auto mt-7 grid max-w-[500px] grid-cols-1 gap-3 sm:grid-cols-2 lg:mx-0">
                <a
                  className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-700 px-4 py-3 text-left transition hover:bg-emerald-600"
                  download="BGE-Arena-v1.2.1.apk"
                  href={APK_URL}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/15">
                      <Download size={19} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9px] font-medium uppercase tracking-[0.12em] text-white/70">{text.android}</span>
                      <span className="block text-sm font-bold">{text.androidName}</span>
                      <span className="block text-[10px] text-white/70">{text.androidVersion}</span>
                    </span>
                  </span>
                  <ArrowDownToLine className="shrink-0" size={17} aria-hidden="true" />
                </a>
                <a
                  className="web-app-link flex min-h-[72px] items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-slate-100"
                  href={WEB_APP_URL}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="web-app-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white">
                      <ExternalLink size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9px] font-medium uppercase tracking-[0.12em] text-slate-400">{text.webAppEyebrow}</span>
                      <span className="block text-sm font-bold text-white">{text.webApp}</span>
                      <span className="block text-[10px] text-slate-400">{text.webAppUrl}</span>
                    </span>
                  </span>
                  <ExternalLink className="shrink-0 text-slate-300" size={17} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="relative z-10 min-w-0 lg:col-span-4" id="tournaments">
              <TournamentCarousel
                error={hasLoadError}
                loading={loading}
                locale={locale}
                tournaments={tournaments}
              />
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.06] bg-[#0d1117]" id="how-to-join">
          <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto mb-9 max-w-xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{text.stepsEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">{text.stepsTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{text.stepsSubtitle}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <article className="step-card rounded-2xl border border-white/10 p-5 sm:p-6" key={step.icon}>
                  <div className="mb-5 flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                      {index === 0 ? <Trophy size={20} /> : index === 1 ? <UserRoundPlus size={20} /> : <CheckCircle2 size={20} />}
                    </span>
                    <span className="font-display text-lg font-bold text-slate-600">{step.icon}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{text[step.title]}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{text[step.body]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="arena-grid border-b border-white/[0.06] bg-obsidian" id="player-rules">
          <div className="mx-auto grid max-w-[1360px] items-center gap-9 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-20">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-panel lg:col-span-5">
              <div className="relative aspect-[16/10] overflow-hidden">
                <img alt="Battleground Esports tournament arena" className="h-full w-full object-cover" loading="lazy" src="./assets/banner.jpg" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090b0e]/80 via-transparent to-black/20" />
                <span className="absolute right-4 top-4 rounded-md border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300 backdrop-blur">
                  {text.navRules}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-500">Fair play first</span>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-emerald-200">BGMI · Squad</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{text.rulesEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight text-white sm:text-4xl">
                {text.rulesTitle}
              </h2>
              <ol className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {[text.ruleOne, text.ruleTwo, text.ruleThree, text.ruleFour].map((rule, index) => (
                  <li className="flex items-start gap-4 py-4 text-sm font-medium leading-relaxed text-slate-200" key={rule}>
                    <span className="font-display text-lg font-bold text-emerald-400">0{index + 1}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">{text.rulesNote}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] bg-[#07090c]" id="footer">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-10">
          <a className="flex items-center gap-2.5" href="#top">
            <img alt="" className="h-9 w-9 object-contain" height="36" src="./assets/navbar-icon.png" width="36" />
            <span>
              <span className="block font-display text-base font-bold text-white">Battleground <span className="text-emerald-400">Esports</span></span>
              <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">{text.about}</span>
            </span>
          </a>
          <span>© {new Date().getFullYear()} Battleground Esports · {text.copyright}</span>
          <div className="flex items-center gap-5">
            <a className="transition hover:text-white" href="https://instagram.com/bge.tournaments" rel="noreferrer" target="_blank">Instagram</a>
            <a className="transition hover:text-white" href="#player-rules">{text.navRules}</a>
            <a className="font-semibold text-slate-300 transition hover:text-white" href="#top">{text.backToTop} ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
