"use client";

import { useState } from "react";
import { Copy, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";

interface CreateStaffModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateStaffModal({ open, onClose }: CreateStaffModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneWa, setPhoneWa] = useState("");
  const [role, setRole] = useState<"designer" | "creative_director" | "admin">("designer");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ email: string; tempPassword: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_staff", fullName, email, phoneWa, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat akun staff.");
        setSubmitting(false);
        return;
      }

      setCreated({ email: data.user.email, tempPassword: data.tempPassword });
      await refreshWorkspaceState();
      setFullName("");
      setEmail("");
      setPhoneWa("");
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setCreated(null);
    setError("");
    onClose();
  }

  return (
    <ModalBlur
      open={open}
      onClose={handleClose}
      badge={<StatusBadge label="Tambah Staff Internal" tone="blue" />}
      title={created ? "Akun Staff Berhasil Dibuat" : "Tambah Akun Tim Desain / Admin"}
      subtitle="Staff baru menerima Password Sementara 1× pakai dan wajib membuat sandi pribadi pada login pertama."
      footer={
        created ? (
          <Button variant="blue" size="sm" className="ml-auto" onClick={handleClose}>
            Selesai
          </Button>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={handleClose}>
              Batal
            </Button>
            <Button type="submit" form="create-staff-form" variant="blue" size="sm" disabled={submitting}>
              <UserPlus className="h-4 w-4" strokeWidth={1.75} />
              {submitting ? "Membuat..." : "Buat Akun Staff"}
            </Button>
          </>
        )
      }
    >
      {created ? (
        <div className="rounded-2xl border border-efika-border bg-efika-canvas p-5 space-y-2 text-center">
          <p className="text-xs text-efika-muted">Kredensial login pertama untuk {created.email}</p>
          <p className="text-2xl font-extrabold tracking-wider tabular-nums text-efika-blue">
            {created.tempPassword}
          </p>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(
                `Email: ${created.email}\nPassword Sementara: ${created.tempPassword}`,
              );
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-efika-blue-soft px-3 py-1.5 text-xs font-semibold text-efika-blue cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? "Tersalin" : "Salin Kredensial"}
          </button>
        </div>
      ) : (
        <form id="create-staff-form" onSubmit={handleCreate} className="space-y-4">
          <FieldGroup label="Nama Lengkap" htmlFor="st-name" required>
            <Input id="st-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </FieldGroup>
          <div className="grid gap-3 sm:grid-cols-2">
            <FieldGroup label="Email Kerja" htmlFor="st-email" required>
              <Input
                id="st-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FieldGroup>
            <FieldGroup label="Nomor WhatsApp" htmlFor="st-wa" required>
              <Input id="st-wa" value={phoneWa} onChange={(e) => setPhoneWa(e.target.value)} required />
            </FieldGroup>
          </div>
          <FieldGroup label="Peran Akses (RBAC)" htmlFor="st-role">
            <Select
              id="st-role"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "designer" | "creative_director" | "admin")
              }
            >
              <option value="designer">Tim Desain (Designer)</option>
              <option value="creative_director">Creative Director (Akses Plotting PIC)</option>
              <option value="admin">Admin Operasional</option>
            </Select>
          </FieldGroup>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </form>
      )}
    </ModalBlur>
  );
}
