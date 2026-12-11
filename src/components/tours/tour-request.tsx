"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode
} from "react";
import { Minus, Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { apiRequest, mutationHeaders } from "@/components/customer/api";
import { useRouter } from "@/i18n/navigation";
import type { ContactMethod } from "@/shared/contracts/inquiry";
import { TOURS, type TourSlug } from "@/shared/tours";
import { cn } from "@/shared/utils";

type TourRequestContextValue = {
  open: () => void;
  /** Shared with the cabin toggle on the page, so choosing Business there carries into the form. */
  business: boolean;
  setBusiness: (business: boolean) => void;
};

const TourRequestContext = createContext<TourRequestContextValue | null>(null);

export function useTourRequest(): TourRequestContextValue {
  const context = useContext(TourRequestContext);
  if (!context) throw new Error("useTourRequest must be used inside TourRequestProvider");
  return context;
}

type FormState = {
  givenName: string;
  familyName: string;
  phone: string;
  email: string;
  preferredContactMethod: ContactMethod;
  adults: number;
  children: number;
  transactionalConsent: boolean;
  partyDataAuthority: boolean;
};

type FieldName = keyof FormState;

const EMPTY: FormState = {
  givenName: "",
  familyName: "",
  phone: "",
  email: "",
  preferredContactMethod: "PHONE",
  adults: 2,
  children: 0,
  transactionalConsent: false,
  partyDataAuthority: false
};

const MAX_PARTY = 9;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClassName =
  "h-12 w-full rounded-[14px] border border-[var(--line)] bg-[var(--ivory)] px-4 text-[color:var(--ink)] outline-none transition focus:border-[var(--brand)] focus:bg-white focus:ring-4 focus:ring-[var(--brand-soft)] aria-[invalid=true]:border-[var(--danger)]";

/**
 * Holds the one request form for a tour page. Every "Request this tour" button
 * on the page opens the same dialog, and the request goes through the same
 * endpoint, outbox and board as a flight request, with the tour named on it.
 */
export function TourRequestProvider({ slug, children }: { slug: TourSlug; children: ReactNode }) {
  const tour = TOURS[slug];
  const t = useTranslations("Tours");
  const consent = useTranslations("Inquiry.review");
  const locale = useLocale();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [business, setBusiness] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const redirectTimer = useRef<number | undefined>(undefined);

  // A customer who leaves during the tick must not be pulled to the confirmation page.
  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  function open() {
    setSubmitError("");
    dialogRef.current?.showModal();
  }

  function close() {
    if (submitting || sent) return;
    dialogRef.current?.close();
  }

  function update<K extends FieldName>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validate(): Partial<Record<FieldName, string>> {
    const next: Partial<Record<FieldName, string>> = {};
    if (!form.givenName.trim()) next.givenName = t("form.errors.required");
    if (!form.familyName.trim()) next.familyName = t("form.errors.required");
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 7 || form.phone.trim().length > 32) next.phone = t("form.errors.phone");
    if (!EMAIL.test(form.email.trim())) next.email = t("form.errors.email");
    if (!form.transactionalConsent) next.transactionalConsent = t("form.errors.consent");
    if (!form.partyDataAuthority) next.partyDataAuthority = t("form.errors.consent");
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const found = validate();
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      dialogRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await apiRequest<{ reference: string }>("/api/v1/inquiries", {
        method: "POST",
        headers: mutationHeaders(),
        body: JSON.stringify({
          // The tour's own flights: the contract refuses a tour request with any other.
          origin: tour.origin,
          destination: tour.destination,
          tripType: "ROUND_TRIP",
          departureDate: tour.departureDate,
          returnDate: tour.returnDate,
          flexibility: "EXACT",
          cabinPreference: business ? "BUSINESS" : "ECONOMY",
          travelers: { adults: form.adults, children: form.children, infants: 0 },
          tour: tour.slug,
          contact: {
            givenName: form.givenName.trim(),
            familyName: form.familyName.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            preferredContactMethod: form.preferredContactMethod,
            preferredLanguage: locale === "vi" ? "vi" : "en"
          },
          // The visa is part of the package, so every tour request is a visa request.
          visaInterest: true,
          transactionalConsent: true,
          partyDataAuthority: true,
          marketingConsent: false
        })
      });
      setSent(true);
      const query = new URLSearchParams({
        reference: result.reference,
        method: form.preferredContactMethod
      });
      // Long enough for the tick to draw, then the same confirmation page a
      // flight request lands on, which is also what counts the lead.
      redirectTimer.current = window.setTimeout(
        () => router.push(`/request/received?${query.toString()}`),
        1100
      );
    } catch {
      setSubmitError(t("form.errors.submit"));
    } finally {
      setSubmitting(false);
    }
  }

  const party = form.adults + form.children;

  return (
    <TourRequestContext.Provider value={{ open, business, setBusiness }}>
      {children}
      <dialog
        aria-labelledby="tour-request-title"
        className="tour-sheet"
        onCancel={(event) => {
          if (submitting || sent) event.preventDefault();
        }}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself.
          if (event.target === event.currentTarget) close();
        }}
        ref={dialogRef}
      >
        <div className="relative flex min-h-full flex-col px-7 pb-7 pt-8 sm:px-9">
          {/* Gone once the request is sent: the page moves on by itself. */}
          {sent ? null : (
            <button
              aria-label={t("close")}
              className="tour-round absolute right-5 top-5"
              onClick={close}
              type="button"
            >
              <X aria-hidden="true" size={18} />
            </button>
          )}

          {sent ? (
            <div
              className="flex flex-1 flex-col items-center justify-center text-center"
              role="status"
            >
              <svg
                aria-hidden="true"
                className="tour-tick size-24"
                fill="none"
                viewBox="0 0 100 100"
              >
                <circle cx="50" cy="50" r="44" />
                <path d="M32 51l12 12 24-26" />
              </svg>
              <p className="font-display mt-6 text-3xl">{t("form.sent")}</p>
            </div>
          ) : (
            <form noValidate onSubmit={submit}>
              <p className="eyebrow">{t(`${tour.key}.name`)}</p>
              <h2 className="font-display mt-2 text-[2rem] leading-tight" id="tour-request-title">
                {t("form.title")}
              </h2>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <TextField
                  autoComplete="given-name"
                  error={errors.givenName}
                  label={t("form.givenName")}
                  maxLength={80}
                  name="givenName"
                  onChange={(value) => update("givenName", value)}
                  value={form.givenName}
                />
                <TextField
                  autoComplete="family-name"
                  error={errors.familyName}
                  label={t("form.familyName")}
                  maxLength={80}
                  name="familyName"
                  onChange={(value) => update("familyName", value)}
                  value={form.familyName}
                />
              </div>
              <div className="mt-3 grid gap-3">
                <TextField
                  autoComplete="tel"
                  error={errors.phone}
                  label={t("form.phone")}
                  maxLength={32}
                  name="phone"
                  onChange={(value) => update("phone", value)}
                  type="tel"
                  value={form.phone}
                />
                <TextField
                  autoComplete="email"
                  error={errors.email}
                  label={t("form.email")}
                  maxLength={320}
                  name="email"
                  onChange={(value) => update("email", value)}
                  type="email"
                  value={form.email}
                />
              </div>

              <fieldset className="mt-4">
                <legend className="mb-2 text-xs font-semibold text-[color:var(--ink-soft)]">
                  {t("form.prefer")}
                </legend>
                <div className="tour-segment tour-segment-light">
                  {(["PHONE", "EMAIL"] as const).map((method) => (
                    <label key={method}>
                      <input
                        checked={form.preferredContactMethod === method}
                        className="sr-only"
                        name="preferredContactMethod"
                        onChange={() => update("preferredContactMethod", method)}
                        type="radio"
                        value={method}
                      />
                      <span>
                        {method === "PHONE" ? t("form.preferPhone") : t("form.preferEmail")}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Stepper
                  decreaseLabel={t("form.decrease", { label: t("form.adults") })}
                  increaseLabel={t("form.increase", { label: t("form.adults") })}
                  label={t("form.adults")}
                  max={MAX_PARTY - form.children}
                  min={1}
                  onChange={(value) => update("adults", value)}
                  value={form.adults}
                />
                <Stepper
                  decreaseLabel={t("form.decrease", { label: t("form.children") })}
                  increaseLabel={t("form.increase", { label: t("form.children") })}
                  hint={t("form.childrenHint")}
                  label={t("form.children")}
                  max={MAX_PARTY - form.adults}
                  min={0}
                  onChange={(value) => update("children", value)}
                  value={form.children}
                />
                <div className="flex items-center justify-between rounded-[14px] bg-[var(--ivory)] px-4 py-3 sm:col-span-2">
                  <span className="text-sm font-semibold" id="tour-business-label">
                    {t("form.business")}
                  </span>
                  <button
                    aria-checked={business}
                    aria-labelledby="tour-business-label"
                    className="tour-switch"
                    onClick={() => setBusiness(!business)}
                    role="switch"
                    type="button"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-2.5">
                <Consent
                  checked={form.transactionalConsent}
                  error={errors.transactionalConsent}
                  label={consent("transactionalConsent")}
                  name="transactionalConsent"
                  onChange={(checked) => update("transactionalConsent", checked)}
                />
                <Consent
                  checked={form.partyDataAuthority}
                  error={errors.partyDataAuthority}
                  label={consent("partyDataAuthority")}
                  name="partyDataAuthority"
                  onChange={(checked) => update("partyDataAuthority", checked)}
                />
              </div>

              {submitError ? (
                <p className="mt-4 text-sm font-semibold text-[color:var(--danger)]" role="alert">
                  {submitError}
                </p>
              ) : null}

              <button
                aria-busy={submitting}
                className={cn("tour-pill tour-pill-accent mt-5 w-full", submitting && "is-loading")}
                disabled={submitting || party > MAX_PARTY}
                type="submit"
              >
                <span>{submitting ? t("form.sending") : t("form.send")}</span>
              </button>
              <p className="muted mt-3 text-center text-xs leading-5">{t("form.noCharge")}</p>
            </form>
          )}
        </div>
      </dialog>
    </TourRequestContext.Provider>
  );
}

export function RequestTourButton({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  const { open } = useTourRequest();
  return (
    <button className={className} onClick={open} type="button">
      {children}
    </button>
  );
}

function TextField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  maxLength
}: {
  label: string;
  name: FieldName;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  type?: "text" | "tel" | "email";
  autoComplete: string;
  /** The same limit the contract enforces, so the server never refuses a length the field allowed. */
  maxLength: number;
}) {
  const id = `tour-${name}`;
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-[color:var(--ink-soft)]" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error ? true : undefined}
        autoComplete={autoComplete}
        maxLength={maxLength}
        className={inputClassName}
        id={id}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-[color:var(--danger)]" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  decreaseLabel,
  increaseLabel
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-[14px] bg-[var(--ivory)] px-4 py-2.5">
      <span className="text-sm font-semibold leading-tight">
        {label}
        {hint ? (
          <span className="block text-[0.7rem] font-normal text-[color:var(--ink-soft)]">
            {hint}
          </span>
        ) : null}
      </span>
      <div className="flex items-center gap-3">
        <button
          aria-label={decreaseLabel}
          className="tour-round size-9 bg-white"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          type="button"
        >
          <Minus aria-hidden="true" size={15} />
        </button>
        <output aria-live="polite" className="tour-count w-5 text-center font-semibold" key={value}>
          {value}
        </output>
        <button
          aria-label={increaseLabel}
          className="tour-round size-9 bg-white"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          type="button"
        >
          <Plus aria-hidden="true" size={15} />
        </button>
      </div>
    </div>
  );
}

function Consent({
  name,
  label,
  checked,
  onChange,
  error
}: {
  name: FieldName;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | undefined;
}) {
  const id = `tour-${name}`;
  return (
    <div>
      <label
        className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-[color:var(--ink-soft)]"
        htmlFor={id}
      >
        <input
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={error ? true : undefined}
          checked={checked}
          className="tour-check mt-0.5"
          id={id}
          name={name}
          onChange={(event) => onChange(event.target.checked)}
          type="checkbox"
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p
          className="ml-7 mt-1 text-xs font-semibold text-[color:var(--danger)]"
          id={`${id}-error`}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
