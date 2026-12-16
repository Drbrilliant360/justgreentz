"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  useForm,
  type FieldValues,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";
import type { z } from "zod";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics/events";
import type { ActionResult, FormAction } from "@/lib/forms/types";

/**
 * Shared client behaviour for every form (SPEC §11.1): react-hook-form validates with
 * the Zod schema, the Server Action re-validates and saves, errors are collected in a
 * summary that receives focus, and the success panel replaces the form.
 */
export function useActionForm<Input extends FieldValues, Output>({
  formId,
  schema,
  action,
  defaultValues,
  successEvent,
}: {
  formId: string;
  schema: z.ZodType<Output, Input>;
  action: FormAction;
  defaultValues: Record<string, unknown>;
  /** Analytics event sent once when the submission succeeds (SPEC §19). */
  successEvent: AnalyticsEvent;
}) {
  const t = useTranslations("Forms");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<
    ActionResult | null,
    FormData
  >(async (previous, formData) => {
    try {
      return await action(previous, formData);
    } catch {
      // The request never reached the server (offline, dropped connection). Say so
      // in the form instead of replacing the page, so nothing typed is lost.
      return { ok: false, formError: t("formErrors.network") };
    }
  }, null);
  const form = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as never,
    shouldFocusError: false,
    // Check a field when the visitor leaves it, then as they correct it, so a
    // mistake is caught beside the field and its message clears while they type.
    mode: "onTouched",
  });
  // True once React has attached to the form; lets tests (and CSS) know it is interactive.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const successRef = useRef<HTMLElement>(null);

  // Move focus to the outcome so screen-reader and keyboard users are not left behind.
  useEffect(() => {
    if (!state) return;
    (state.ok ? successRef : summaryRef).current?.focus();
    // A repeat sign-up is not a new conversion.
    if (state.ok && state.notice !== "duplicate") trackEvent(successEvent);
  }, [state, successEvent]);

  // Ask before a half-filled form is lost to a closed tab or a reload.
  const unsent = form.formState.isDirty && !state?.ok;
  useEffect(() => {
    if (!unsent) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsent]);

  const translate = (code: string) => {
    const [key = "invalid", count] = code.split(":");
    const known = t.has(`errors.${key}` as "errors.invalid") ? key : "invalid";
    return t(
      `errors.${known}` as "errors.invalid",
      count ? { count: Number(count) } : undefined,
    );
  };

  const clientErrors = form.formState.errors as Record<
    string,
    { message?: unknown } | undefined
  >;
  const serverErrors = state && !state.ok ? state.fieldErrors : undefined;
  const hasClientErrors = Object.keys(clientErrors).length > 0;

  /** The message for one field: the browser's check first, else the server's. */
  function error(name: string): string | undefined {
    const message = clientErrors[name]?.message;
    if (typeof message === "string") return translate(message);
    // Server messages belong to the last submission; hide them once the browser objects.
    return hasClientErrors ? undefined : serverErrors?.[name]?.[0];
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void form.handleSubmit(
      () => {
        const formData = new FormData(formRef.current ?? undefined);
        startTransition(() => formAction(formData));
      },
      () => requestAnimationFrame(() => summaryRef.current?.focus()),
    )(event);
  }

  return {
    formId,
    locale,
    state,
    pending,
    // Field components are shared between forms, so they see untyped field names.
    register: form.register as unknown as UseFormRegister<FieldValues>,
    watch: form.watch as unknown as UseFormWatch<FieldValues>,
    error,
    /** Id of a field's control, used by labels and the error summary. */
    id: (name: string) => `${formId}-${name}`,
    formProps: {
      ref: useCallback((element: HTMLFormElement | null) => {
        formRef.current = element;
      }, []),
      action: formAction,
      onSubmit,
      noValidate: true,
      "data-hydrated": hydrated || undefined,
    },
    formError:
      state && !state.ok && !hasClientErrors ? state.formError : undefined,
    // Callback refs, so the returned object holds no ref values read during render.
    focusSummaryNode: useCallback((element: HTMLElement | null) => {
      summaryRef.current = element;
    }, []),
    focusSuccessNode: useCallback((element: HTMLElement | null) => {
      successRef.current = element;
    }, []),
    sendingLabel: t("sending"),
    requiredLabel: tCommon("required"),
    errorTitle: t("errorTitle"),
    summaryTitle: (count: number) => t("errorSummary", { count }),
    securityLabel: t("securityCheck"),
  };
}

export type ActionForm = ReturnType<typeof useActionForm>;
