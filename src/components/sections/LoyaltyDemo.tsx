'use client';

import { Car, Coffee, Flower2, Gift, Pizza, RotateCcw, Scissors, Shirt, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Sample shops: names and rewards are in the messages (LoyaltyDemo.shops). All invented. */
const SHOPS = {
  cafe: { icon: Coffee, color: '#19483b' },
  barber: { icon: Scissors, color: '#3a3180' },
  nails: { icon: Flower2, color: '#a3215f' },
  pizza: { icon: Pizza, color: '#b8232a' },
  carwash: { icon: Car, color: '#2545d6' },
  clothes: { icon: Shirt, color: '#0b5c74' },
} as const satisfies Record<string, { icon: LucideIcon; color: string }>;

type Shop = keyof typeof SHOPS;
const SHOP_KEYS = Object.keys(SHOPS) as Shop[];

const STEPS = ['scan', 'join', 'save', 'collect', 'redeem', 'return'] as const;
const ALERTS = ['nearby', 'away', 'birthday'] as const;
type Alert = (typeof ALERTS)[number];
type Side = 'customer' | 'shop';

/** Stamps needed for the reward. */
const GOAL = 10;

type State = {
  /** What the customer's phone shows. */
  screen: 'poster' | 'form' | 'save' | 'wallet' | 'alert';
  /** What the shop's reader shows. */
  reader: 'idle' | 'read' | 'stamped' | 'redeemed';
  tab: 'reader' | 'alerts';
  stamps: number;
  offers: boolean;
  alert: Alert;
  /** Phone on show where only one fits. */
  side: Side;
};

const START: State = { screen: 'poster', reader: 'idle', tab: 'reader', stamps: 0, offers: false, alert: 'nearby', side: 'customer' };

function currentStep({ screen, reader, tab, stamps }: State): (typeof STEPS)[number] {
  if (screen === 'poster') return 'scan';
  if (screen === 'form') return 'join';
  if (screen === 'save') return 'save';
  if (screen === 'alert' || tab === 'alerts') return 'return';
  return stamps >= GOAL || reader === 'redeemed' ? 'redeem' : 'collect';
}

/**
 * Interactive walk-through of a digital stamp card on two phones: the customer's and the
 * shop's. It is a simulation: no pass is created, nothing is sent and nothing is stored.
 */
export function LoyaltyDemo() {
  const t = useTranslations('LoyaltyDemo');
  const [shop, setShop] = useState<Shop>('cafe');
  const [state, setState] = useState<State>(START);
  const { screen, reader, tab, stamps, offers, side } = state;

  const update = (patch: Partial<State>) => setState((current) => ({ ...current, ...patch }));
  const step = currentStep(state);
  const full = stamps >= GOAL;
  const hasCard = screen === 'wallet' || screen === 'alert';
  const name = t(`shops.${shop}.name`);
  const reward = t(`shops.${shop}.reward`);
  const Icon = SHOPS[shop].icon;

  const goTo = (target: (typeof STEPS)[number]) => {
    const base = { ...START, offers };
    const card = { ...base, screen: 'wallet', side: 'shop' } as const;
    const next: Record<typeof target, State> = {
      scan: base,
      join: { ...base, screen: 'form' },
      save: { ...base, screen: 'save', stamps: 1 },
      collect: { ...card, stamps: 1 },
      redeem: { ...card, stamps: GOAL },
      return: { ...card, stamps: full ? GOAL : Math.max(stamps, 1), tab: 'alerts' },
    };
    setState(next[target]);
  };

  const card = (
    <div className="shrink-0 overflow-hidden rounded-2xl bg-(--shop) text-white">
      <div className="flex items-center justify-between gap-3 px-3.5 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold leading-tight">
          <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
          {name}
        </span>
        <span className="shrink-0 text-sm font-semibold tabular-nums">{t('count', { count: stamps, goal: GOAL })}</span>
      </div>
      <div aria-hidden="true" className="grid grid-cols-5 gap-2 bg-black/20 p-3.5">
        {Array.from({ length: GOAL }, (_, i) => (
          <span
            key={i}
            className={cn(
              'flex aspect-square items-center justify-center rounded-full text-xs font-semibold transition-colors duration-500',
              i < stamps ? 'bg-lime text-ink' : 'border border-dashed border-white/60',
            )}
          >
            {i < stamps ? <Icon className="size-4" strokeWidth={2} /> : i === GOAL - 1 ? <Gift className="size-4" strokeWidth={1.75} /> : i + 1}
          </span>
        ))}
      </div>
      <div className="flex items-end justify-between gap-3 px-3.5 py-3 text-sm leading-tight">
        <span>{full ? t('rewardReady', { reward }) : t('left', { count: GOAL - stamps })}</span>
        <span className="shrink-0 font-semibold">{t('customerName')}</span>
      </div>
      <div className="flex justify-center pb-4">
        <SampleCode className="size-20" />
      </div>
    </div>
  );

  return (
    <div
      role="group"
      aria-labelledby="loyalty-demo-title"
      data-loyalty-demo=""
      data-keep-clear=""
      className="rounded-lg border border-line-strong bg-ink-2 p-4 sm:p-8 lg:p-12"
      style={{ '--shop': SHOPS[shop].color } as CSSProperties}
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="lg:col-span-5 lg:pr-6">
          <h3 id="loyalty-demo-title" className="display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-none">
            {t('title')}
          </h3>
          <p className="mt-4 leading-relaxed text-mute">{t('intro')}</p>

          <fieldset className="mt-7">
            <legend className="text-sm text-mute">{t('shopLabel')}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {SHOP_KEYS.map((key) => (
                <Chip key={key} active={shop === key} onClick={() => setShop(key)}>
                  {t(`shops.${key}.kind`)}
                </Chip>
              ))}
            </div>
          </fieldset>

          <div role="group" aria-label={t('stepsLabel')} className="mt-7 grid grid-cols-3 gap-2">
            {STEPS.map((key) => (
              <button
                key={key}
                type="button"
                aria-current={step === key ? 'step' : undefined}
                onClick={() => goTo(key)}
                className={cn(
                  'min-h-11 rounded-lg border px-2 text-sm font-medium transition-colors duration-300',
                  step === key ? 'border-lime bg-lime text-ink' : 'border-line-strong text-paper/85 hover:border-lime',
                )}
              >
                {t(`steps.${key}.name`)}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-6 sm:min-h-28">
            <p className="text-lg font-semibold tracking-tight">{t(`steps.${step}.title`)}</p>
            <p className="mt-2 leading-relaxed text-mute">{t(`steps.${step}.text`)}</p>
          </div>
          <button type="button" onClick={() => setState(START)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-lime">
            <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {t('reset')}
          </button>
        </div>

        <div className="lg:col-span-7">
          <div role="group" aria-label={t('phoneLabel')} className="mx-auto mb-5 grid max-w-[18rem] grid-cols-2 rounded-full bg-ink p-1 sm:hidden">
            {(['customer', 'shop'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={side === option}
                onClick={() => update({ side: option })}
                className={cn('min-h-11 rounded-full text-sm font-medium transition-colors duration-300', side === option ? 'bg-paper text-ink' : 'text-mute')}
              >
                {t(option)}
              </button>
            ))}
          </div>

          <div className="flex justify-center gap-5 xl:gap-8">
            <Phone label={t('customerPhone')} hidden={side !== 'customer'}>
              {screen === 'poster' && (
                <>
                  <div className="my-auto flex flex-col items-center gap-4 rounded-2xl bg-(--shop) px-4 py-7 text-center text-white">
                    <Icon aria-hidden="true" className="size-8" strokeWidth={1.5} />
                    <p className="text-xl font-semibold leading-tight">{t('poster', { goal: GOAL, reward })}</p>
                    <SampleCode className="size-28" />
                    <p className="text-sm leading-snug">{t('posterText', { name })}</p>
                  </div>
                  <Action onClick={() => update({ screen: 'form' })}>{t('scanPoster')}</Action>
                </>
              )}

              {screen === 'form' && (
                <>
                  <p className="text-xl font-semibold leading-tight">{t('formTitle', { name })}</p>
                  <dl className="grid gap-3 text-sm">
                    {(['name', 'phone', 'birthday'] as const).map((field) => (
                      <div key={field} className="border-b border-line-strong pb-2.5">
                        <dt className="text-mute">{t(`form.${field}`)}</dt>
                        <dd className="mt-1 text-base">{t(`form.${field}Value`)}</dd>
                      </div>
                    ))}
                  </dl>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm leading-snug">
                    <input type="checkbox" checked={offers} onChange={(event) => update({ offers: event.target.checked })} className="size-5 shrink-0 accent-lime" />
                    {t('offers')}
                  </label>
                  <Action onClick={() => update({ screen: 'save', stamps: 1 })}>{t('create')}</Action>
                </>
              )}

              {screen === 'save' && (
                <>
                  <p className="text-xl font-semibold leading-tight">{t('ready')}</p>
                  {card}
                  <Action onClick={() => update({ screen: 'wallet', side: 'shop' })}>{t('keep')}</Action>
                </>
              )}

              {screen === 'wallet' && (
                <>
                  <p className="text-xl font-semibold leading-tight">Wallet</p>
                  {card}
                  {(reader === 'stamped' || reader === 'redeemed') && (
                    <p className="rounded-xl bg-ink-3 p-3 text-sm leading-snug">
                      {reader === 'redeemed' ? t('thanks') : full ? t('rewardReady', { reward }) : t('updated', { count: stamps, goal: GOAL })}
                    </p>
                  )}
                </>
              )}

              {screen === 'alert' && (
                <>
                  <p aria-hidden="true" className="pt-8 text-center text-6xl font-semibold tracking-tight">
                    9:41
                  </p>
                  <button type="button" onClick={() => update({ screen: 'wallet' })} className="mt-4 flex gap-3 rounded-2xl bg-paper p-3.5 text-left text-sm leading-snug text-ink">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--shop) text-white">
                      <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                    </span>
                    <span>
                      <span className="block font-semibold">{name}</span>
                      {t(`alerts.${state.alert}.message`)}
                    </span>
                  </button>
                  <p className="mt-auto text-center text-sm text-mute">{t('openAlert')}</p>
                </>
              )}
            </Phone>

            <Phone label={t('shopPhone')} hidden={side !== 'shop'}>
              {tab === 'reader' ? (
                <>
                  <p className="text-xl font-semibold leading-tight">{t('reader')}</p>
                  <div className="flex min-h-44 flex-1 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-lime/70 bg-ink p-4 text-center">
                    {reader === 'read' && <SampleCode className="size-24" />}
                    <p className="leading-snug">
                      {!hasCard && t('waiting')}
                      {hasCard && reader === 'idle' && t('bringCard')}
                      {hasCard && reader === 'read' && (full ? t('rewardReady', { reward }) : t('updated', { count: stamps, goal: GOAL }))}
                      {hasCard && reader === 'stamped' && t('stamped')}
                      {hasCard && reader === 'redeemed' && t('redeemed')}
                    </p>
                  </div>
                  {reader === 'read' ? (
                    <Action onClick={() => update(full ? { stamps: 0, reader: 'redeemed' } : { stamps: stamps + 1, reader: 'stamped' })}>{full ? t('giveReward') : t('addStamp')}</Action>
                  ) : (
                    <Action disabled={!hasCard} onClick={() => update({ reader: 'read', screen: 'wallet' })}>
                      {reader === 'idle' ? t('readCard') : t('readAgain')}
                    </Action>
                  )}
                </>
              ) : (
                <>
                  <p className="text-xl font-semibold leading-tight">{t('alertsTitle')}</p>
                  <p className="text-sm leading-snug text-mute">{!hasCard ? t('noCustomer') : offers ? t('pickAlert') : t('noConsent')}</p>
                  {hasCard && !offers && <Action onClick={() => update({ offers: true })}>{t('simulateConsent')}</Action>}
                  {ALERTS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      disabled={!hasCard || !offers}
                      onClick={() => update({ alert: key, screen: 'alert', side: 'customer' })}
                      className="rounded-xl border border-line-strong p-3 text-left text-sm leading-snug transition-colors duration-300 enabled:hover:border-lime disabled:cursor-default disabled:opacity-50"
                    >
                      <span className="block font-semibold">{t(`alerts.${key}.when`)}</span>
                      <span className="mt-0.5 block text-mute">{t(`alerts.${key}.message`)}</span>
                    </button>
                  ))}
                </>
              )}
              <div role="group" aria-label={t('shopPhone')} className="mt-auto grid grid-cols-2 gap-1 rounded-full bg-ink p-1">
                {(['reader', 'alerts'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={tab === option}
                    onClick={() => update({ tab: option, reader: 'idle', screen: screen === 'alert' ? 'wallet' : screen })}
                    className={cn('min-h-10 rounded-full text-sm font-medium transition-colors duration-300', tab === option ? 'bg-ink-3 text-lime' : 'text-mute hover:text-paper')}
                  >
                    {t(option === 'reader' ? 'reader' : 'alertsTitle')}
                  </button>
                ))}
              </div>
            </Phone>
          </div>
        </div>
      </div>
      <p className="mt-8 border-t border-line pt-5 text-sm leading-relaxed text-mute">{t('note')}</p>
    </div>
  );
}

function Phone({ label, hidden, children }: { label: string; hidden: boolean; children: ReactNode }) {
  return (
    <div className={cn('w-full max-w-[18rem] sm:block', hidden && 'max-sm:hidden')}>
      <p className="mb-3 text-center text-sm text-mute max-sm:sr-only">{label}</p>
      <div className="flex min-h-[35rem] flex-col gap-4 rounded-[2.25rem] border-[6px] border-ink-3 bg-ink-2 p-4 pt-6 shadow-[0_0_0_1px_var(--color-line-strong)]">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn('min-h-10 rounded-full border px-4 text-sm transition-colors duration-300', active ? 'border-paper bg-paper text-ink' : 'border-line-strong text-paper/85 hover:border-lime')}
    >
      {children}
    </button>
  );
}

function Action({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-12 shrink-0 rounded-full bg-lime px-4 text-sm font-semibold text-ink transition-colors duration-300 enabled:hover:bg-paper disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** Drawing that looks like a QR code. It holds no data: scanning it does nothing. */
const CODE = (() => {
  const size = 21;
  const finder = (x: number, y: number) => {
    const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3));
    return ring === 3 || ring <= 1;
  };
  let path = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [left, right, top, bottom] = [x < 8, x > 12, y < 8, y > 12];
      let on = (x * 7 + y * 11 + ((x * y) % 5) * 3 + ((x ^ y) % 7)) % 5 < 2;
      if (top && left) on = x < 7 && y < 7 && finder(x, y);
      else if (top && right) on = x > 13 && y < 7 && finder(x - 14, y);
      else if (bottom && left) on = x < 7 && y > 13 && finder(x, y - 14);
      if (on) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return path;
})();

function SampleCode({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-2 -2 25 25" shapeRendering="crispEdges" className={cn('rounded-md bg-white', className)}>
      <path d={CODE} fill="#08090b" />
    </svg>
  );
}
