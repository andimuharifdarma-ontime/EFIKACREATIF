"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldGroup, Input, Textarea } from "@/components/ui/Input";
import { useDemoState } from "@/lib/data/demo-store";
import { appEnv } from "@/lib/env";

export default function AdminSettingsPage() {
  const { reset } = useDemoState();
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          A-08 · Pengaturan Studio, Rekening, WA Resmi &amp; Template SOP/NDA
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Konfigurasi Operasional Efika Creative
        </h1>
      </div>

      <Card className="space-y-5 max-w-3xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldGroup label="Nomor WhatsApp Admin Resmi" htmlFor="set-wa">
            <Input id="set-wa" defaultValue={appEnv.adminWaDisplay} />
          </FieldGroup>
          <FieldGroup label="Email Studio & SMTP Notifikasi" htmlFor="set-email">
            <Input id="set-email" defaultValue="efikacreativestudio@gmail.com" />
          </FieldGroup>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldGroup label="Rekening Pembayaran (Transfer)" htmlFor="set-bank">
            <Input id="set-bank" defaultValue="BCA 8840-1293-44 a.n. Efika Creative" />
          </FieldGroup>
          <FieldGroup label="Persentase Default Insentif Desainer" htmlFor="set-inc">
            <Input id="set-inc" defaultValue="25%" />
          </FieldGroup>
        </div>

        <FieldGroup label="Klausul Ringkas SOP & NDA Default (Tampil di Tautan Khusus 01B)" htmlFor="set-sop">
          <Textarea
            id="set-sop"
            defaultValue="Pengerjaan dimulai setelah persetujuan SOP & verifikasi DP 50%. Revisi dilakukan langsung di Portal Klien (maks 3 putaran). Berkas master (.ZIP/Figma/Drive) dibuka otomatis setelah pelunasan 100%."
          />
        </FieldGroup>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-efika-border pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              reset();
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset Data Demo ke Kondisi Awal
          </Button>
          <Button
            variant="blue"
            size="sm"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
          >
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            {saved ? "Tersimpan!" : "Simpan Pengaturan"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
