"use client";

import { useState } from "react";
import Link from "next/link";
import { usePageHero } from "@/components/standard-pages/PageHero";

/* ================= CONFIGURATION ================= */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const CREATE_PAYMENT_URL = `${SUPABASE_URL}/functions/v1/create-payment`;
const CHECK_PAYMENT_URL = `${SUPABASE_URL}/functions/v1/check-payment`;

/* ================= ICONS ================= */

const ArrowRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const HeartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21s-7.5-4.5-9.5-9C1 8.5 3 5 6.5 5c2 0 3.5 1 5.5 3.5C14 6 15.5 5 17.5 5 21 5 23 8.5 21.5 12c-2 4.5-9.5 9-9.5 9z" />
  </svg>
);

const LockIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const PhoneIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

/* ================= STYLES ================= */

const inputCls =
  "w-full bg-white border border-[#e6e9ef] rounded-xl px-4 py-3.5 text-[0.95rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/50 focus:shadow-[0_8px_20px_rgba(11,77,162,0.08)]";

/* ================= DATA ================= */

const presetAmounts = [1000, 2500, 5000, 10000, 25000, 50000];

const impactLine: Record<number, string> = {
  1000: "Funds learning materials for one Peace Club session.",
  2500: "Covers transport for a volunteer school visit.",
  5000: "Reaches up to 50 students in one campaign session.",
  10000: "Sponsors a full day of peace education activities.",
  25000: "Supports a month of a Peace Club's operations.",
  50000: "Helps fund a Fellowship seat for a young leader.",
};

type PaymentStatus = "idle" | "pending" | "successful" | "failed" | "expired";

type PaymentResult = {
  success?: boolean;
  error?: string;
  paymentAttemptId?: string;
  donationId?: string;
  paymentStatus?: string;
  isTest?: boolean;
};

/* ================= API HELPERS ================= */

async function callPaymentFunction(url: string, body: Record<string, unknown>) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Payment configuration is missing. Please contact the organisation.",
    );
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Unable to process your request.");
  }

  return result;
}

async function checkPaymentStatus(
  paymentAttemptId: string,
): Promise<PaymentResult> {
  return callPaymentFunction(CHECK_PAYMENT_URL, {
    paymentAttemptId,
  });
}

/* ================= PAGE ================= */

export default function DonatePage() {
  const [amount, setAmount] = useState<number | "">("");
  const [customAmount, setCustomAmount] = useState("");
  const [method] = useState<"mtn">("mtn");
  const [phone, setPhone] = useState("");
  const [donorName, setDonorName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");

  const [paymentAttemptId, setPaymentAttemptId] = useState<string | null>(null);

  const [donationReference, setDonationReference] = useState<string | null>(
    null,
  );

  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const finalAmount =
    typeof amount === "number"
      ? amount
      : customAmount.trim() !== ""
        ? Number(customAmount)
        : 0;

  const formatAmount = (n: number) =>
    new Intl.NumberFormat("fr-CM", {
      maximumFractionDigits: 0,
    }).format(n);

  usePageHero({
    image:
      "/fieldwork/20.jpeg",
    eyebrow: "Support Our Work",
    title: "Give Peace a Chance",
    description:
      "Your gift fuels campaigns, peace clubs, and young leaders across Cameroon.",
    breadcrumbs: [{ label: "Donate" }],
  });

  /* ================= CHECK PAYMENT ================= */

  const checkCurrentPayment = async () => {
    if (!paymentAttemptId) return;

    setChecking(true);
    setErrorMessage("");

    try {
      const result = await checkPaymentStatus(paymentAttemptId);

      const status = result.paymentStatus?.toLowerCase();

      if (status === "successful") {
        setPaymentStatus("successful");
        setStatusMessage("Your payment has been confirmed.");
      } else if (status === "failed") {
        setPaymentStatus("failed");
        setStatusMessage("Your payment was not successful.");
      } else if (status === "expired") {
        setPaymentStatus("expired");
        setStatusMessage("This payment request has expired.");
      } else {
        setPaymentStatus("pending");
        setStatusMessage("We are still waiting for payment confirmation.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to check payment status.",
      );
    } finally {
      setChecking(false);
    }
  };

  /* ================= SUBMIT DONATION ================= */

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setStatusMessage("");

    if (!Number.isSafeInteger(finalAmount) || finalAmount < 100) {
      setErrorMessage(
        "Please enter a valid donation amount of at least 100 XAF.",
      );
      return;
    }

    if (!phone.trim()) {
      setErrorMessage("Please enter your phone number.");
      return;
    }

    setSubmitting(true);

    try {
      // Create donation and initiate MTN sandbox request.
      const result = await callPaymentFunction(CREATE_PAYMENT_URL, {
        amount: Number(finalAmount),
        method,
        phone: phone.trim(),
        donorName: donorName.trim(),
      });

      if (
        !result.success ||
        !result.payment?.id ||
        !result.donation?.reference
      ) {
        throw new Error(
          result.error || "Could not create your payment request.",
        );
      }

      const attemptId = result.payment.id as string;

      setPaymentAttemptId(attemptId);
      setDonationReference(result.donation.reference);
      setPaymentStatus("pending");
      setStatusMessage(
        "Your payment request has been created. Checking its status...",
      );

      // Check the payment every 3 seconds for up to 90 seconds.
      for (let i = 0; i < 30; i++) {
        await new Promise((resolve) => setTimeout(resolve, 3000));

        const paymentResult = await checkPaymentStatus(attemptId);

        const status = paymentResult.paymentStatus?.toLowerCase();

        if (status === "successful") {
          setPaymentStatus("successful");
          setStatusMessage("Your payment has been confirmed.");
          return;
        }

        if (status === "failed") {
          setPaymentStatus("failed");
          setStatusMessage("Your payment was not successful.");
          return;
        }

        if (status === "expired") {
          setPaymentStatus("expired");
          setStatusMessage("This payment request has expired.");
          return;
        }
      }

      // The request is still pending after 90 seconds.
      setPaymentStatus("pending");
      setStatusMessage(
        "Your payment is still awaiting confirmation. You can check again below.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= PAYMENT RESULT ================= */

  if (paymentStatus !== "idle") {
    return (
      <div className="bg-white">
        <section className="relative py-24 md:py-36">
          <div className="max-w-xl mx-auto px-6 md:px-10 text-center">
            {paymentStatus === "successful" && (
              <>
                <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-[#e8f0fb] text-[#0b4da2] mb-6">
                  <CheckCircleIcon />
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                  Thank you.
                </h1>

                <p className="text-[1.02rem] text-[#6b7686] leading-relaxed mb-6 max-w-md mx-auto">
                  Your sandbox payment has been confirmed.
                </p>
              </>
            )}

            {paymentStatus === "pending" && (
              <>
                <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-[#fff5df] text-[#b7791f] mb-6">
                  <ClockIcon />
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                  Payment pending
                </h1>

                <p className="text-[1.02rem] text-[#6b7686] leading-relaxed mb-6 max-w-md mx-auto">
                  {statusMessage}
                </p>
              </>
            )}

            {paymentStatus === "failed" && (
              <>
                <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-[#fff0f0] text-[#c53030] mb-6">
                  <ClockIcon />
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                  Payment failed
                </h1>

                <p className="text-[1.02rem] text-[#6b7686] leading-relaxed mb-6 max-w-md mx-auto">
                  {statusMessage}
                </p>
              </>
            )}

            {paymentStatus === "expired" && (
              <>
                <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-[#fff5df] text-[#b7791f] mb-6">
                  <ClockIcon />
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                  Request expired
                </h1>

                <p className="text-[1.02rem] text-[#6b7686] leading-relaxed mb-6 max-w-md mx-auto">
                  {statusMessage}
                </p>
              </>
            )}

            <div className="bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-5 mb-6 text-left">
              <div className="flex justify-between gap-4 mb-3">
                <span className="text-sm text-[#8892a3]">Donation amount</span>
                <span className="font-bold text-[#1a1a1a]">
                  {formatAmount(finalAmount)} XAF
                </span>
              </div>

              <div className="flex justify-between gap-4 mb-3">
                <span className="text-sm text-[#8892a3]">Payment method</span>
                <span className="font-bold text-[#1a1a1a]">MTN MoMo</span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-sm text-[#8892a3]">Reference</span>
                <span className="font-bold text-[#0b4da2] text-right break-all">
                  {donationReference}
                </span>
              </div>
            </div>

            <div className="bg-[#fff8e8] border border-[#f1dfb6] rounded-xl p-4 mb-6 text-left">
              <p className="text-sm font-bold text-[#8a641d] mb-1">
                Sandbox test
              </p>
              <p className="text-xs text-[#806b42] leading-relaxed">
                This is a test transaction. MTN is currently using its fixed €1
                sandbox request, not charging your actual XAF donation amount or
                your entered phone number.
              </p>
            </div>

            {errorMessage && (
              <p className="text-sm text-[#c53030] mb-4">{errorMessage}</p>
            )}

            {paymentStatus === "pending" && (
              <button
                type="button"
                onClick={checkCurrentPayment}
                disabled={checking}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.9rem] px-7 py-3.5 rounded-full border-none cursor-pointer disabled:opacity-50 mb-4"
              >
                <ClockIcon />
                {checking ? "Checking..." : "Check payment status"}
              </button>
            )}

            {paymentStatus === "failed" || paymentStatus === "expired" ? (
              <button
                type="button"
                onClick={() => {
                  setPaymentStatus("idle");
                  setPaymentAttemptId(null);
                  setDonationReference(null);
                  setErrorMessage("");
                  setStatusMessage("");
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.9rem] px-7 py-3.5 rounded-full border-none cursor-pointer mb-4"
              >
                Try again
                <ArrowRightIcon />
              </button>
            ) : null}

            <div className="flex flex-wrap justify-center gap-3 mt-5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all hover:bg-[#e8f0fb]"
              >
                Back Home
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all hover:bg-[#e8f0fb]"
              >
                See Your Impact
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ================= DONATION FORM ================= */

  return (
    <div className="bg-white">
      <section className="relative py-10 md:py-24">
        <div className="max-w-2xl mx-auto px-6 md:px-10">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#e6e9ef] shadow-[0_4px_24px_rgba(11,77,162,0.06)] p-6 md:p-10"
          >
            {/* Heading */}
            <div className="mb-8 text-center">
              <h2 className="text-xl md:text-2xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-2">
                Make a donation
              </h2>
              <p className="text-[0.88rem] text-[#6b7686] leading-relaxed">
                Choose an amount. Choose a payment method. That's it.
              </p>
            </div>

            {/* Sandbox notice */}
            <div className="mb-6 bg-[#fff8e8] border border-[#f1dfb6] rounded-xl p-4">
              <p className="text-sm font-bold text-[#8a641d] mb-1">
                Payment testing mode
              </p>
              <p className="text-xs text-[#806b42] leading-relaxed">
                We are currently testing the payment system. No actual XAF
                donation will be collected.
              </p>
            </div>

            {/* Amount presets */}
            <div className="mb-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {presetAmounts.map((preset) => {
                  const isActive = amount === preset;

                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(preset);
                        setCustomAmount("");
                      }}
                      className={`px-4 py-3.5 rounded-xl border-2 font-extrabold text-[0.92rem] tabular-nums transition-all duration-200 ${
                        isActive
                          ? "border-[#0b4da2] bg-[#0b4da2] text-white shadow-[0_8px_20px_rgba(11,77,162,0.25)]"
                          : "border-[#e6e9ef] bg-white text-[#3a4150] hover:border-[#0b4da2]/40 hover:text-[#0b4da2]"
                      }`}
                    >
                      {formatAmount(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom amount */}
            <div className="mb-5">
              <div className="relative">
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmount("");
                  }}
                  placeholder="Or enter a custom amount"
                  className={`${inputCls} pr-16`}
                />

                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[0.82rem] font-bold text-[#8892a3] pointer-events-none">
                  XAF
                </span>
              </div>
            </div>

            {/* Impact line */}
            {finalAmount >= 100 && (
              <div className="mb-6 flex items-center gap-3 bg-[#e8f0fb] border border-[#0b4da2]/15 rounded-xl px-4 py-3.5">
                <span className="shrink-0 grid place-items-center w-8 h-8 rounded-full bg-[#0b4da2] text-white">
                  <HeartIcon />
                </span>

                <span className="text-[0.86rem] text-[#3a4150] leading-snug">
                  {impactLine[finalAmount] ??
                    `Your gift of ${formatAmount(finalAmount)} XAF will help us reach more young people with peace education.`}
                </span>
              </div>
            )}

            {/* Payment method */}
            <div className="mb-5">
              <div className="grid grid-cols-2 gap-2.5">
                {/* MTN */}
                <label
                  htmlFor="method-mtn"
                  className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#0b4da2] bg-white shadow-[0_8px_20px_rgba(11,77,162,0.10)] cursor-pointer"
                >
                  <input
                    type="radio"
                    id="method-mtn"
                    name="method"
                    value="mtn"
                    checked
                    readOnly
                    className="sr-only"
                  />

                  <span
                    className="grid place-items-center w-10 h-10 rounded-lg font-extrabold text-[0.62rem] tracking-tight shrink-0"
                    style={{
                      backgroundColor: "#ffcc00",
                      color: "#1a1a1a",
                    }}
                  >
                    MTN
                  </span>

                  <span className="flex flex-col min-w-0">
                    <span className="text-[0.86rem] font-extrabold text-[#1a1a1a] leading-tight">
                      MTN MoMo
                    </span>
                    <span className="text-[0.68rem] text-[#8892a3] leading-tight">
                      Mobile Money
                    </span>
                  </span>

                  <span className="ml-auto grid place-items-center w-5 h-5 rounded-full bg-[#0b4da2] text-white shrink-0">
                    <CheckIcon />
                  </span>
                </label>

                {/* Orange - unavailable */}
                <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#e6e9ef] bg-[#f7f9fc] opacity-50 cursor-not-allowed">
                  <span
                    className="grid place-items-center w-10 h-10 rounded-lg text-white font-extrabold text-[0.62rem] tracking-tight shrink-0"
                    style={{ backgroundColor: "#ff7900" }}
                  >
                    OM
                  </span>

                  <span className="flex flex-col min-w-0">
                    <span className="text-[0.86rem] font-extrabold text-[#1a1a1a] leading-tight">
                      Orange Money
                    </span>
                    <span className="text-[0.68rem] text-[#8892a3] leading-tight">
                      Coming soon
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="mb-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="MTN MoMo number (e.g. 6XX XXX XXX)"
                className={inputCls}
              />

              <p className="mt-1.5 text-[0.74rem] text-[#8892a3]">
                Enter your phone number for the donation record. Sandbox testing
                does not charge this number.
              </p>
            </div>

            {/* Optional name */}
            <div className="mb-6">
              <input
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Your name (optional)"
                className={inputCls}
              />
            </div>

            {/* Error message */}
            {errorMessage && (
              <div className="mb-5 bg-[#fff0f0] border border-[#f5caca] rounded-xl px-4 py-3">
                <p className="text-sm text-[#c53030]">{errorMessage}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={
                submitting ||
                !Number.isSafeInteger(finalAmount) ||
                finalAmount < 100 ||
                !phone.trim()
              }
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.95rem] px-8 py-4 rounded-full border-none cursor-pointer shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)] disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              <HeartIcon />

              {submitting
                ? "Processing..."
                : finalAmount >= 100
                  ? `Test ${formatAmount(finalAmount)} XAF donation`
                  : "Donate Now"}
            </button>

            <p className="mt-4 text-center text-[0.72rem] text-[#8892a3]">
              Minimum 100 XAF · Sandbox testing only
            </p>

            {/* Divider */}
            <div className="my-8 flex items-center gap-4">
              <span className="flex-1 h-px bg-[#eef1f6]" />
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8892a3]">
                Coming Soon
              </span>
              <span className="flex-1 h-px bg-[#eef1f6]" />
            </div>

            {/* Coming soon strip */}
            <div className="flex flex-wrap justify-center gap-2">
              {["Bank Transfer", "Card", "PayPal", "International"].map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-[#8892a3] bg-[#f7f9fc] border border-[#e6e9ef] px-3 py-1.5 rounded-full"
                >
                  <ClockIcon />
                  {m}
                </span>
              ))}
            </div>
          </form>

          {/* Need help */}
          <div className="mt-6 flex items-center justify-center gap-2 text-[0.8rem] text-[#8892a3]">
            <PhoneIcon />
            <span>
              Need help? Call{" "}
              <a
                href="tel:+237674773114"
                className="font-bold text-[#0b4da2] no-underline hover:underline"
              >
                +237 674 773 114
              </a>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
