"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { bookableCatalog, loadCatalog } from "@/lib/catalog";
import {
  cleanInstagram,
  detectTimezone,
  emptyForm,
  getSelection,
  normalizeUrl,
  validateStep,
} from "@/lib/booking";
import { createClient } from "@/lib/supabase/client";
import type { BookingCatalog, BookingForm, FormErrors } from "@/types/booking";
import type { ContactInfo } from "@/types/content";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CatalogProvider } from "./CatalogContext";
import { Confirmation } from "./Confirmation";
import { ProgressSteps } from "./ProgressSteps";
import { StepConsultation } from "./StepConsultation";
import { StepDetails } from "./StepDetails";
import { StepPackage } from "./StepPackage";
import { StepReview } from "./StepReview";
import { StepService } from "./StepService";
import { SummaryCard } from "./SummaryCard";

const STEP_LABELS = ["Service", "Package", "Your details", "Consultation", "Review"];
const LAST_STEP = STEP_LABELS.length - 1;

function freshForm(): BookingForm {
  return { ...emptyForm, timezone: detectTimezone() };
}

// Links from the pricing pages look like /booking?service=engagement&plan=growth
function initialState(
  serviceParam: string | null,
  planParam: string | null,
  catalog: BookingCatalog
) {
  const form = freshForm();
  let step = 0;

  const service = catalog.services.find((s) => s.id === serviceParam);
  if (service) {
    form.category = service.category;
    form.serviceId = service.id;
    if (service.billing === "project") form.duration = "one-time";
    const plan = service.plans.find((p) => p.id === planParam);
    if (plan) form.planId = plan.id;
    step = 1;
  }
  return { form, step };
}

function saveErrorMessage(message?: string) {
  if (message?.includes("too_many_requests")) {
    return "You have sent several requests recently. Please wait a while before sending another, or contact us directly on Instagram or by email.";
  }
  if (message?.includes("invalid_date")) {
    return "That consultation date is no longer available. Please go back and choose another date.";
  }
  if (message?.includes("invalid_service") || message?.includes("invalid_package")) {
    return "That service or package is no longer available. Please refresh the page and choose again.";
  }
  return "We could not save your request right now. Please try again in a moment, or contact us directly on Instagram or by email.";
}

export function BookingWizard({
  catalog: initialCatalog,
  contact,
}: {
  catalog: BookingCatalog;
  contact: ContactInfo;
}) {
  const params = useSearchParams();
  const [catalog, setCatalog] = useState(initialCatalog);
  const [initial] = useState(() =>
    initialState(params.get("service"), params.get("plan"), initialCatalog)
  );

  const [form, setForm] = useState<BookingForm>(initial.form);
  const [step, setStep] = useState(initial.step);
  const [errors, setErrors] = useState<FormErrors>({});
  const [reference, setReference] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);

  function scrollToTop() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function update(patch: Partial<BookingForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof BookingForm)[]) delete next[key];
      return next;
    });
  }

  function goTo(target: number) {
    setErrors({});
    setSubmitError("");
    setStep(target);
    scrollToTop();
  }

  function next() {
    const found = validateStep(step, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    goTo(step + 1);
  }

  async function submit() {
    if (submitting) return;

    for (let s = 0; s <= LAST_STEP; s++) {
      const found = validateStep(s, form);
      if (Object.keys(found).length > 0) {
        setErrors(found);
        setStep(s);
        scrollToTop();
        return;
      }
    }

    setSubmitting(true);
    setSubmitError("");

    const supabase = createClient();

    // Make sure the prices on screen are still current
    const latest = await loadCatalog(supabase);
    if (!latest.error) {
      const fresh = bookableCatalog(latest.catalog);
      const before = getSelection(form, catalog);
      const after = getSelection(form, fresh);
      setCatalog(fresh);

      if (!after.service || !after.plan || !after.price) {
        setSubmitting(false);
        if (!after.service) {
          setForm((prev) => ({ ...prev, category: "", serviceId: "", planId: "", duration: "" }));
          setStep(0);
        } else {
          setForm((prev) => ({ ...prev, planId: "" }));
          setStep(1);
        }
        setSubmitError("That service or package is no longer available. Please choose again.");
        scrollToTop();
        return;
      }

      if (before.price?.amount !== after.price.amount) {
        setSubmitting(false);
        setSubmitError(
          `Our prices were just updated. The total is now ${after.price.display}. Please review it and submit again.`
        );
        return;
      }
    }

    const { data, error } = await supabase.rpc("submit_booking", {
      p_service: form.serviceId,
      p_package: form.planId,
      p_duration: form.duration,
      p_custom_weeks: form.duration === "custom" ? form.customWeeks : null,
      p_name: form.fullName.trim(),
      p_email: form.email.trim(),
      p_instagram: cleanInstagram(form.instagram),
      p_business: form.businessName.trim(),
      p_website: normalizeUrl(form.website) ?? "",
      p_description: form.description.trim(),
      p_date: form.date,
      p_time: form.time,
      p_timezone: form.timezone,
      p_channel: form.channel,
    });

    setSubmitting(false);

    if (error || typeof data !== "string") {
      setSubmitError(saveErrorMessage(error?.message));
      return;
    }

    setReference(data);
    scrollToTop();
  }

  function reset() {
    setForm(freshForm());
    setErrors({});
    setSubmitError("");
    setStep(0);
    setReference(null);
    scrollToTop();
  }

  if (reference) {
    return (
      <CatalogProvider catalog={catalog}>
        <div ref={topRef} className="scroll-mt-24">
<Confirmation form={form} reference={reference} contact={contact} onReset={reset} />
        </div>
      </CatalogProvider>
    );
  }

  const stepProps = { form, errors, update };

  return (
    <CatalogProvider catalog={catalog}>
      <div ref={topRef} className="scroll-mt-24">
        <ProgressSteps steps={STEP_LABELS} current={step} />
        <p className="sr-only" aria-live="polite">
          Step {step + 1} of {STEP_LABELS.length}: {STEP_LABELS[step]}
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step === LAST_STEP) void submit();
              else next();
            }}
            className="flex flex-col gap-4"
          >
            <div className="lg:hidden">
              <SummaryCard form={form} compact />
            </div>

            <Card className="p-6 sm:p-8">
              {step === 0 && <StepService {...stepProps} />}
              {step === 1 && <StepPackage {...stepProps} />}
              {step === 2 && <StepDetails {...stepProps} />}
              {step === 3 && <StepConsultation {...stepProps} />}
              {step === 4 && <StepReview {...stepProps} onEdit={goTo} />}
            </Card>

            {submitError && (
              <p role="alert" className="text-sm text-danger">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              {step > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => goTo(step - 1)}
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" size="lg" disabled={submitting}>
                {step === LAST_STEP
                  ? submitting
                    ? "Submitting..."
                    : "Submit Request"
                  : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>

          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <SummaryCard form={form} />
            </div>
          </aside>
        </div>
      </div>
    </CatalogProvider>
  );
}