"use client";

import Link from "next/link";
import { KeyRound, MessageCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function ClientProfilePage() {
  const { state } = useDemoState();
  const profile = state.me ?? state.profiles[0];
  const clientProjects = state.projects;

  const toggleNda = async (projectId: string, currentValue: boolean) => {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ndaEnabled: !currentValue }),
    });
    if (res.ok) {
      await refreshWorkspaceState();
    }
  };

  const adminWa = useStudioWaPhone(state.settings?.waPhone);
  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya ${profile?.fullName ?? "Klien"} ingin berkonsultasi terkait akun Portal Klien saya.`,
    adminWa,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
          Profil Klien &amp; Pengaturan Privasi NDA
        </p>
        <h1 className="mt-1 text-2xl font-bold text-efika-ink">
          Keamanan Akun &amp; Kerahasiaan Karya
        </h1>
        <p className="mt-1 text-sm text-efika-secondary">
          Kelola identitas akun, password pribadi, dan opsi Non-Disclosure Agreement (NDA) per proyek.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold text-efika-ink">Identitas Akun Klien</h2>
          <dl className="space-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-efika-muted">Nama Lengkap</dt>
              <dd className="font-semibold text-efika-ink">
                {profile?.fullName ?? (state.loaded ? "—" : "Memuat...")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-efika-muted">Email Login</dt>
              <dd className="font-semibold text-efika-ink">
                {profile?.email ?? (state.loaded ? "—" : "Memuat...")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-efika-muted">WhatsApp Terdaftar</dt>
              <dd className="font-semibold text-efika-ink">
                {profile?.phoneWa ?? (state.loaded ? "—" : "Memuat...")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-efika-muted">Status Keamanan</dt>
              <dd className="font-semibold text-emerald-700">
                {profile?.accountStatusLabel ?? (state.loaded ? "Aktif" : "Memuat...")}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 pt-2">
            <Link href="/ganti-password">
              <Button variant="outline" size="sm" className="w-full">
                <KeyRound className="h-4 w-4" strokeWidth={1.75} />
                Ubah Password Pribadi
              </Button>
            </Link>
            <a href={waUrl} target="_blank" rel="noreferrer">
              <Button variant="ghost" size="sm" className="w-full">
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                Hubungi Admin via WhatsApp
              </Button>
            </a>
          </div>
        </Card>

        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-efika-ink">
              Pengaturan Privasi NDA per Proyek
            </h2>
            <p className="text-xs text-efika-secondary">
              Jika NDA diaktifkan, sistem otomatis mengunci tombol publikasi di Portal Studio sehingga karya Anda tidak akan pernah tampil di Portofolio Publik.
            </p>
          </div>

          <div className="space-y-3">
            {clientProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-efika-border bg-efika-canvas p-6 text-center text-sm text-efika-secondary">
                Belum ada proyek aktif yang dapat diatur privasi NDA-nya. Setelah proyek Anda aktif, pengaturan NDA akan muncul di sini.
              </div>
            ) : (
              clientProjects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-efika-border bg-efika-canvas p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-efika-coral">{project.code}</span>
                      <span className="text-sm font-bold text-efika-ink">{project.brandName}</span>
                    </div>
                    <p className="text-xs text-efika-secondary flex items-center gap-1.5">
                      {project.ndaEnabled ? (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" strokeWidth={1.75} />
                          NDA Aktif — Terkunci dari Portofolio Publik
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="h-3.5 w-3.5 text-efika-muted" strokeWidth={1.75} />
                          Non-NDA — Boleh ditampilkan sebagai studi kasus setelah selesai
                        </>
                      )}
                    </p>
                  </div>

                  <Button
                    variant={project.ndaEnabled ? "dark" : "outline"}
                    size="sm"
                    onClick={() => toggleNda(project.id, project.ndaEnabled)}
                  >
                    {project.ndaEnabled ? "Nonaktifkan NDA" : "Aktifkan NDA"}
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
