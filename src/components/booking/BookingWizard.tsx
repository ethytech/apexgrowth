"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { catalogServices, getPlans } from "@/data/booking";
import { detectTimezone, emptyForm, generateReference, validateStep } from "@/lib/booking";
import type { BookingForm, FormErrors } from "@/types/booking";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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
function initialState(serviceParam: string | null, planParam: string | null) {
  const form = freshForm();
  let step = 0;

  const service = catalogServices.find((s) => s.id === serviceParam);
  if (service) {
    form.category = service.category;
    form.serviceId = service.id;
    if (service.category === "website") form.duration = "one-time";
    const plan = getPlans(service.id).find((p) => p.id === planParam);
    if (plan) form.planId = plan.id;
    step = 1;
  }
  return { form, step };
}

export function BookingWizard() {
  const params = useSearchParams();
  const [initial] = useState(() =>
    initialState(params.get("service"), params.get("plan"))
  );

  const [form, setForm] = useState<BookingForm>(initial.form);
  const [step, setStep] = useState(initial.step);
  const [errors, setErrors] = useState<FormErrors>({});
  const [reference, setReference] = useState<string | null>(null);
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
    setStep(target);
    scrollToTop();
  }

  function next() {
    const found = validateStep(step, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    goTo(step + 1);
  }

  function submit() {
    for (let s = 0; s <= LAST_STEP; s++) {
      const found = validateStep(s, form);
      if (Object.keys(found).length > 0) {
        setErrors(found);
        setStep(s);
        scrollToTop();
        return;
      }
    }

    // PHASE 4: save the booking to Supabase here, then show the confirmation.
    setReference(generateReference());
    scrollToTop();
  }

  function reset() {
    setForm(freshForm());
    setErrors({});
    setStep(0);
    setReference(null);
    scrollToTop();
  }

  if (reference) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <Confirmation form={form} reference={reference} onReset={reset} />
      </div>
    );
  }

  const stepProps = { form, errors, update };

  return (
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
            if (step === LAST_STEP) submit();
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

          <div className="flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button type="button" variant="secondary" onClick={() => goTo(step - 1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" size="lg">
              {step === LAST_STEP ? "Submit Request" : "Continue"}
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
  );
}