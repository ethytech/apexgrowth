"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/admin";
import { isoDate } from "@/lib/booking";
import { expenseCategories, parseAmount } from "@/lib/finance";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

const selectClass = cn(fieldClass, "[color-scheme:dark]");

export function ExpenseForm() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("software");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const text = description.trim();
    const parsed = parseAmount(amount);
    const when = date || isoDate(0);

    if (text.length < 2 || text.length > 200)
      return fail("Describe the expense in 2 to 200 characters.");
    if (parsed === null)
      return fail("Enter an amount greater than 0, with up to 2 decimals.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(when) || when > isoDate(1))
      return fail("The date cannot be in the future.");

    setBusy(true);
    const { data, error } = await createClient()
      .from("expenses")
      .insert({ description: text, category, amount: parsed, spent_at: when })
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      return fail(error ? `Could not save: ${error.message}` : "Nothing was saved.");
    }

    setMessage({ type: "ok", text: `Expense of ${formatMoney(parsed)} recorded.` });
    setDescription("");
    setAmount("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field id="exp-description" label="What was it for?">
        <input
          id="exp-description"
          maxLength={200}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="For example: Domain renewal"
          className={fieldClass}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="exp-category" label="Category">
          <select
            id="exp-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={selectClass}
          >
            {expenseCategories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="exp-amount" label="Amount (USD)">
          <input
            id="exp-amount"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>

      <Field id="exp-date" label="Date" optional hint="Leave empty for today.">
        <input
          id="exp-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={selectClass}
        />
      </Field>

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}

      <div>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Record expense"}
        </Button>
      </div>
    </form>
  );
}