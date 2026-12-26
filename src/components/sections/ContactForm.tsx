'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CircleAlert, LoaderCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, type FieldError } from 'react-hook-form';
import { contactLinkValues } from '@/components/ui/contact-links';
import { Link } from '@/i18n/navigation';
import { BUDGETS, contactSchema, LIMITS, PROJECT_TYPES, today, type ContactData, type ContactInput, type ContactResponse } from '@/lib/contact';
import { cn } from '@/lib/utils';

type Status = 'idle' | 'sending' | 'sent' | 'demo' | 'error';
type TextField = 'name' | 'email' | 'company' | 'country' | 'description';

const inputClass =
  'peer block w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-3 text-lg text-paper outline-none transition-colors duration-300 placeholder:text-mute/55 hover:border-paper/40 focus:border-lime aria-[invalid=true]:border-[#ff8b7b]';

/**
 * Project enquiry form: React Hook Form + the shared Zod schema (validated again on
 * the server). In demo mode the request goes through validation and the API, and the
 * form then states plainly that nothing was sent or stored.
 */
export function ContactForm({ demo }: { demo: boolean }) {
  const t = useTranslations('Contact.form');
  const c = useTranslations('Contact');
  const common = useTranslations('Common');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>('idle');
  const [sentName, setSentName] = useState('');
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const formId = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, submitCount, isSubmitting },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', company: '', country: '', description: '', date: '', website: '' },
  });

  useEffect(() => {
    if (status === 'sent' || status === 'demo') resultHeading.current?.focus();
  }, [status]);

  const message = (field: TextField | 'projectType' | 'budget' | 'date' | 'consent', error?: FieldError) => {
    if (!error?.message) return undefined;
    const limits = (LIMITS as Record<string, { min?: number; max?: number }>)[field] ?? {};
    const key = ['required', 'email', 'min', 'max', 'consent', 'date'].includes(error.message) ? error.message : 'required';
    return t(`errors.${key}` as 'errors.required', { min: limits.min ?? 0, max: limits.max ?? 0 });
  };

  const onSubmit = async (data: ContactData) => {
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify(data),
      });
      const body = (await response.json()) as ContactResponse;
      if (!body.ok) throw new Error(body.error);
      setSentName(data.name);
      setStatus(body.mode === 'sent' ? 'sent' : 'demo');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent' || status === 'demo') {
    const isDemo = status === 'demo';
    return (
      <div role="status" className={cn('rounded-lg border p-8 md:p-12', isDemo ? 'border-lime/40 bg-lime/[0.04]' : 'border-line-strong bg-ink-2')}>
        <p className="label flex items-center gap-3 text-lime">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
          {isDemo ? c('demoTitle') : c('label')}
        </p>
        <h2 ref={resultHeading} tabIndex={-1} className="display mt-6 text-display-sm outline-none">
          {isDemo ? t('demoSuccess.title') : t('success.title')}
        </h2>
        <p className="mt-6 max-w-lg text-lead text-mute">
          {isDemo ? t.rich('demoSuccess.text', contactLinkValues(common('newTab'))) : t('success.text', { name: sentName })}
        </p>
        <button
          type="button"
          onClick={() => {
            reset();
            setStatus('idle');
          }}
          className="group/again mt-10 inline-flex h-12 items-center gap-3 rounded-full border border-line-strong px-6 text-sm font-medium transition-colors duration-500 hover:border-paper hover:bg-paper hover:text-ink"
        >
          {t('again')}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover/again:translate-x-1" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  const hasErrors = submitCount > 0 && Object.keys(errors).length > 0;
  const sending = status === 'sending' || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-describedby={hasErrors ? `${formId}-summary` : undefined} className="flex flex-col gap-10">
      {hasErrors && (
        <p id={`${formId}-summary`} role="alert" className="flex items-center gap-3 rounded-md border border-[#ff8b7b]/40 bg-[#ff8b7b]/[0.06] px-4 py-3 text-sm text-[#ffb3a8]">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {t('errors.summary')}
        </p>
      )}

      <div className="grid gap-10 md:grid-cols-2 md:gap-x-8">
        <Field id={`${formId}-name`} label={t('name')} required={t('required')} error={message('name', errors.name)}>
          <input id={`${formId}-name`} type="text" autoComplete="name" placeholder={t('placeholders.name')} className={inputClass} {...register('name')} {...a11y(`${formId}-name`, errors.name)} />
        </Field>
        <Field id={`${formId}-email`} label={t('email')} required={t('required')} error={message('email', errors.email)}>
          <input id={`${formId}-email`} type="email" inputMode="email" autoComplete="email" placeholder={t('placeholders.email')} className={inputClass} {...register('email')} {...a11y(`${formId}-email`, errors.email)} />
        </Field>
        <Field id={`${formId}-company`} label={t('company')} optional={t('optional')} error={message('company', errors.company)}>
          <input id={`${formId}-company`} type="text" autoComplete="organization" placeholder={t('placeholders.company')} className={inputClass} {...register('company')} {...a11y(`${formId}-company`, errors.company)} />
        </Field>
        <Field id={`${formId}-country`} label={t('country')} optional={t('optional')} error={message('country', errors.country)}>
          <input id={`${formId}-country`} type="text" autoComplete="country-name" placeholder={t('placeholders.country')} className={inputClass} {...register('country')} {...a11y(`${formId}-country`, errors.country)} />
        </Field>
      </div>

      <Choices
        legend={t('projectType')}
        required={t('required')}
        error={message('projectType', errors.projectType)}
        errorId={`${formId}-projectType-error`}
        options={PROJECT_TYPES.map((value) => ({ value, label: t(`projectTypes.${value}`) }))}
        inputProps={register('projectType')}
      />

      <Choices
        legend={t('budget')}
        required={t('required')}
        error={message('budget', errors.budget)}
        errorId={`${formId}-budget-error`}
        options={BUDGETS.map((value) => ({ value, label: t(`budgets.${value}`) }))}
        inputProps={register('budget')}
      />

      <Field id={`${formId}-description`} label={t('description')} required={t('required')} error={message('description', errors.description)}>
        <textarea
          id={`${formId}-description`}
          rows={5}
          placeholder={t('placeholders.description')}
          className={cn(inputClass, 'min-h-36 resize-y leading-relaxed')}
          {...register('description')}
          {...a11y(`${formId}-description`, errors.description)}
        />
      </Field>

      <div className="grid gap-10 md:grid-cols-2 md:gap-x-8">
        <Field id={`${formId}-date`} label={t('date')} optional={t('optional')} error={message('date', errors.date)}>
          <input id={`${formId}-date`} type="date" min={today()} className={cn(inputClass, '[color-scheme:dark]')} {...register('date')} {...a11y(`${formId}-date`, errors.date)} />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input id={`${formId}-website`} type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div>
        <label className="group/consent flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            className="peer mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-transparent transition-colors checked:border-lime checked:bg-lime aria-[invalid=true]:border-[#ff8b7b]"
            {...register('consent')}
            {...a11y(`${formId}-consent`, errors.consent)}
          />
          <span className="text-sm leading-relaxed text-mute">
            {t.rich('consent', {
              link: (chunks: ReactNode) => (
                <Link href="/privacy" className="link-underline text-paper" target="_blank">
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>
        {errors.consent && (
          <p id={`${formId}-consent-error`} className="mt-3 pl-9 text-sm text-[#ffb3a8]">
            {message('consent', errors.consent)}
          </p>
        )}
      </div>

      {status === 'error' && (
        <p role="alert" className="flex items-center gap-3 text-sm text-[#ffb3a8]">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {t('errors.generic')}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-6 border-t border-line pt-8">
        <button
          type="submit"
          disabled={sending}
          aria-disabled={sending}
          className="group/send inline-flex h-14 items-center gap-3 rounded-full bg-lime px-8 text-[0.9375rem] font-semibold text-ink transition-colors duration-500 hover:bg-paper disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              {t('sending')}
            </>
          ) : (
            <>
              {t('submit')}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover/send:translate-x-1" strokeWidth={2} />
            </>
          )}
        </button>
        {demo && <p className="text-xs text-mute">{t('demoNote')}</p>}
      </div>
    </form>
  );
}

function a11y(id: string, error?: FieldError) {
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined } as const;
}

function Field({ id, label, required, optional, error, children }: { id: string; label: string; required?: string; optional?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label flex items-center gap-2 text-mute">
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="text-lime">
              *
            </span>
            <span className="sr-only">({required})</span>
          </>
        )}
        {optional && <span className="normal-case tracking-normal text-mute/70">· {optional}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2.5 text-sm text-[#ffb3a8]">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  legend,
  required,
  error,
  errorId,
  options,
  inputProps,
}: {
  legend: string;
  required: string;
  error?: string;
  errorId: string;
  options: { value: string; label: string }[];
  inputProps: ReturnType<ReturnType<typeof useForm<ContactInput, unknown, ContactData>>['register']>;
}) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="label flex items-center gap-2 text-mute">
        {legend}
        <span aria-hidden="true" className="text-lime">
          *
        </span>
        <span className="sr-only">({required})</span>
      </legend>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input type="radio" value={option.value} className="peer sr-only" {...inputProps} />
            <span className="flex h-11 items-center rounded-full border border-line-strong px-5 text-sm text-paper/85 transition-colors duration-300 hover:border-paper/50 peer-checked:border-paper peer-checked:bg-paper peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-3 text-sm text-[#ffb3a8]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
