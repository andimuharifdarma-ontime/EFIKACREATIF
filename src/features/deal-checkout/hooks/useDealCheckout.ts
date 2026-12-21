"use client";

import { useEffect, useState } from "react";
import type { UploadedFileResult } from "@/components/ui/FileUploadField";
import type { StudioSettingDto } from "@/lib/db/catalog-mappers";
import type { PaymentMethod, QuotationRecord } from "@/lib/domain/types";

export function useDealCheckout(token: string) {
  const [quotation, setQuotation] = useState<QuotationRecord | null>(null);
  const [settings, setSettings] = useState<StudioSettingDto | null>(null);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [existingPersonalAccount, setExistingPersonalAccount] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sopChecked, setSopChecked] = useState(false);
  const [ndaEnabled, setNdaEnabled] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [proof, setProof] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const cacheKey = `efika_deal_tmp_pw_${token}`;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/deals/${encodeURIComponent(token)}`, { cache: "no-store" });
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!active) return;
        const qt = data.quotation as QuotationRecord;
        const verifiedPay = Array.isArray(data.payments)
          ? data.payments.find((p: { receiptNumber?: string }) => p.receiptNumber)
          : null;

        setQuotation(qt);
        if (data.settings) setSettings(data.settings as StudioSettingDto);
        setReceiptCode(verifiedPay?.receiptNumber ?? null);
        setSopChecked(Boolean(qt.sopAcceptedAt));
        setNdaEnabled(qt.ndaEnabled);

        if (qt.status === "verified" || qt.status === "dp_submitted") {
          setStep(3);
          const cached = window.sessionStorage.getItem(cacheKey);
          if (cached) {
            setTempPassword(cached);
          } else {
            const accRes = await fetch(`/api/deals/${encodeURIComponent(token)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "ensure_client_access" }),
            });
            if (accRes.ok && active) {
              const accData = await accRes.json();
              if (accData.tempPassword) {
                setTempPassword(accData.tempPassword);
                window.sessionStorage.setItem(cacheKey, accData.tempPassword);
              }
              if (accData.existingPersonalAccount) setExistingPersonalAccount(true);
            }
          }
        } else if (qt.status === "sop_accepted") {
          setStep(2);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token, cacheKey]);

  async function confirmSop() {
    if (!sopChecked || !quotation) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/deals/${encodeURIComponent(quotation.dealToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept_sop",
          ndaEnabled,
          signerName: quotation.clientName,
        }),
      });
      if (!res.ok) {
        setError("Gagal menyimpan persetujuan SOP.");
        return;
      }
      setQuotation((prev) =>
        prev ? { ...prev, sopAcceptedAt: new Date().toISOString(), ndaEnabled, status: "sop_accepted" } : prev,
      );
      setStep(2);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitDp() {
    if (!quotation) return;
    if (method !== "tunai_onsite" && !proof) {
      setError("Mohon unggah bukti transfer atau resi QRIS terlebih dahulu.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/deals/${encodeURIComponent(quotation.dealToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_dp",
          method,
          proofUrl: proof?.url,
          proofFileName: proof?.fileName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim bukti pembayaran DP.");
        return;
      }
      if (data.tempPassword) {
        setTempPassword(data.tempPassword);
        window.sessionStorage.setItem(cacheKey, data.tempPassword);
      }
      if (data.existingPersonalAccount) setExistingPersonalAccount(true);
      setQuotation((prev) => (prev ? { ...prev, status: "dp_submitted", ndaEnabled } : prev));
      setStep(3);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  function copyCredentials() {
    if (!quotation) return;
    const text = tempPassword
      ? `Email: ${quotation.clientEmail}\nPassword Sementara: ${tempPassword}`
      : `Email: ${quotation.clientEmail}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return {
    quotation,
    settings,
    receiptCode,
    tempPassword,
    existingPersonalAccount,
    loading,
    notFound,
    step,
    setStep,
    sopChecked,
    setSopChecked,
    ndaEnabled,
    setNdaEnabled,
    method,
    setMethod,
    proof,
    setProof,
    submitting,
    error,
    copied,
    confirmSop,
    submitDp,
    copyCredentials,
  };
}
