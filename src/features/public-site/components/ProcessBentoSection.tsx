const STEPS = [
  {
    num: "01",
    title: "Konsultasi Bebas Login",
    description:
      "Diskusi langsung via WhatsApp, Efika AI 24/7, atau isi Form Brief 2 menit tanpa wajib membuat akun di awal.",
  },
  {
    num: "02",
    title: "Tautan Deal SOP, NDA & DP 50%",
    description:
      "Setelah sepakat, buka Tautan Khusus untuk menyetujui SOP, aktifkan opsi kerahasiaan NDA, bayar DP 50%, dan unduh Kuitansi PDF.",
  },
  {
    num: "03",
    title: "Pantau & Unduh Master .ZIP",
    description:
      "Akun Portal Klien aktif otomatis pasca-DP. Lacak 5 tahap milestone, kirim revisi langsung ke Tim Desain, dan unduh aset final pasca-lunas.",
  },
];

export function ProcessBentoSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-[72px] lg:py-20 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex rounded-full border border-[var(--pub-border)] px-3 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
            Alur Kerja Studio
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[var(--pub-ink)]">
            Transparan dari diskusi hingga serah terima.
          </h2>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-[var(--pub-secondary)]">
          Dirancang supaya pemilik bisnis fokus ke pertumbuhan brand, sementara seluruh progres,
          revisi, dan berkas tetap rapi terdokumentasi.
        </p>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[var(--pub-surface)] grid grid-cols-1 divide-y divide-[var(--pub-border)] md:grid-cols-3 md:divide-y-0 md:divide-x">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="flex flex-col justify-between gap-8 p-7 sm:p-8 transition-colors hover:bg-[var(--pub-surface-soft)]/50"
          >
            <div className="flex items-start justify-between">
              <span className="text-5xl sm:text-6xl font-bold tracking-tighter text-[var(--pub-ink)]/14 tabular-nums leading-none">
                {step.num}
              </span>
              <span className="rounded-full border border-[var(--pub-border)] px-2.5 py-1 text-[10.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
                Tahap {step.num}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-[19px] font-bold tracking-tight text-[var(--pub-ink)]">
                {step.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[var(--pub-secondary)]">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
