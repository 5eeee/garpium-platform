"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRef, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DESCRIPTION_MAX_LENGTH,
  filterNameInput,
  filterTelegramInput,
  formatRuPhone,
  sanitizeDescription,
} from "@/lib/form-fields";
import { leadCreateSchema } from "@/lib/validators/lead";

type LeadFormValues = {
  source: string;
  name: string;
  phone: string;
  email: string;
  telegram?: string;
  description?: string;
  consent: boolean;
  website?: string;
  calculator?: unknown;
};

type LeadFormProps = {
  source?: string;
  compact?: boolean;
  minimal?: boolean;
  responseHours?: number;
  calculator?: unknown;
  externalDescription?: string;
  onSuccess?: () => void;
};

const utmKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export function LeadForm({
  source = "form",
  compact = false,
  minimal = false,
  responseHours = 24,
  calculator,
  externalDescription,
  onSuccess,
}: LeadFormProps) {
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const phonePrevRef = useRef("");
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadCreateSchema) as Resolver<LeadFormValues>,
    defaultValues: {
      source,
      name: "",
      phone: "",
      email: "",
      telegram: "",
      description: "",
      consent: false,
      website: "",
    },
  });

  async function onSubmit(values: LeadFormValues) {
    setServerMessage(null);
    setSuccess(false);

    const searchParams =
      typeof window === "undefined"
        ? new URLSearchParams()
        : new URLSearchParams(window.location.search);
    const utm = Object.fromEntries(
      utmKeys
        .map((key) => [key, searchParams.get(key) ?? undefined])
        .filter(([, value]) => value),
    );

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        description: externalDescription ?? values.description,
        source,
        calculator,
        utm,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; fields?: Record<string, string[]> }
        | null;
      const fieldError = payload?.fields
        ? Object.values(payload.fields).flat()[0]
        : undefined;
      setServerMessage(
        fieldError ?? payload?.error ?? "Не удалось отправить заявку.",
      );
      return;
    }

    reset();
    phonePrevRef.current = "";
    setSuccess(true);
    setServerMessage(
      `Заявка отправлена. Ответим в течение ${responseHours} часов.`,
    );
    onSuccess?.();
  }

  const formGap = minimal ? "gap-2.5" : compact ? "gap-3" : "gap-4";
  const fieldsClass = minimal
    ? "lead-form__fields lead-form__fields--minimal grid grid-cols-1 gap-2.5 sm:grid-cols-3"
    : compact
      ? "grid grid-cols-1 gap-3"
      : "grid gap-4 md:grid-cols-2";

  return (
    <form
      className={cn("lead-form flex flex-col", formGap, minimal && "lead-form--minimal")}
      onSubmit={handleSubmit(onSubmit)}
    >
      <input type="hidden" {...register("source")} value={source} />
      <input
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        {...register("website")}
      />
      <div className={fieldsClass}>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input
              label="Имя"
              placeholder="Иван"
              autoComplete="name"
              maxLength={60}
              error={errors.name?.message}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(event) =>
                field.onChange(filterNameInput(event.target.value))
              }
            />
          )}
        />
        <Controller
          name="phone"
          control={control}
          render={({ field }) => {
            if (field.value !== phonePrevRef.current) {
              phonePrevRef.current = field.value;
            }

            return (
              <Input
                label="Телефон"
                placeholder="+7 (900) 000-00-00"
                autoComplete="tel"
                inputMode="tel"
                error={errors.phone?.message}
                name={field.name}
                ref={field.ref}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  const next = formatRuPhone(
                    event.target.value,
                    phonePrevRef.current,
                  );
                  phonePrevRef.current = next;
                  field.onChange(next);
                }}
              />
            );
          }}
        />
        <Input
          label="Email"
          placeholder="hello@company.ru"
          autoComplete="email"
          inputMode="email"
          maxLength={120}
          error={errors.email?.message}
          {...register("email")}
        />
        {!minimal ? (
          <Controller
            name="telegram"
            control={control}
            render={({ field }) => (
              <Input
                label="Telegram"
                placeholder="@username"
                autoComplete="off"
                spellCheck={false}
                maxLength={33}
                error={errors.telegram?.message}
                name={field.name}
                ref={field.ref}
                value={field.value ?? ""}
                onBlur={field.onBlur}
                onChange={(event) =>
                  field.onChange(filterTelegramInput(event.target.value))
                }
              />
            )}
          />
        ) : null}
      </div>
      {externalDescription === undefined ? (
        <div className={cn(minimal && "lead-form__description")}>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <Textarea
                label={minimal ? "О проекте" : "Задача"}
                placeholder={
                  minimal
                    ? "Кратко: чем занимаетесь, что нужно сделать"
                    : "Опишите проект, сроки и что важно для результата"
                }
                maxLength={DESCRIPTION_MAX_LENGTH}
                error={errors.description?.message}
                name={field.name}
                ref={field.ref}
                value={field.value ?? ""}
                onBlur={field.onBlur}
                className={cn(minimal && "lead-form__description-field")}
                onChange={(event) =>
                  field.onChange(sanitizeDescription(event.target.value))
                }
              />
            )}
          />
        </div>
      ) : null}
      <div className="lead-form__consent">
        <Checkbox
          className="lead-form__consent-input"
          label={
          minimal ? (
            <>
              Согласие на{" "}
              <Link href="/consent" className="text-accent underline">
                обработку данных
              </Link>
            </>
          ) : (
            <>
              Согласен на{" "}
              <Link href="/consent" className="text-accent underline">
                обработку персональных данных
              </Link>{" "}
              и принимаю{" "}
              <Link href="/privacy" className="text-accent underline">
                политику конфиденциальности
              </Link>
            </>
          )
        }
        error={errors.consent?.message}
        {...register("consent")}
        />
      </div>
      {serverMessage ? (
        <p
          className={
            success ? "text-small-fluid text-success" : "text-small-fluid text-error"
          }
        >
          {serverMessage}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting} className="lead-form__submit">
        {isSubmitting ? "Отправляем..." : "Отправить заявку"}
      </Button>
    </form>
  );
}
