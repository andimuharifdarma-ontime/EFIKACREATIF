import { ScrollReveal } from "./ScrollReveal";

const STEPS = [
  {
    num: "01",
    title: "Obrolan & Arah Visual",
    description:
      "Mulai dari cerita bisnis Anda — eksplorasi referensi bersama Efika AI atau ngobrol langsung dengan tim kami tanpa perlu membuat akun di awal.",
  },
  {
    num: "02",
    title: "Ruang Kerja & Kesepakatan Rapi",
    description:
      "Ruang lingkup, jadwal pengerjaan, hingga opsi kerahasiaan NDA disepakati tertulis agar proses kreatif berjalan nyaman dan terukur.",
  },
  {
    num: "03",
    title: "Kolaborasi & Serah Terima Aset",
    description:
      "Pantau perkembangan tiap milestone di ruang kerja klien, kirim catatan revisi langsung ke desainer, hingga seluruh berkas final siap digunakan.",
  },
];

export function ProcessBentoSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24 space-y-10">
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">Cara Kami Bekerja</p>
            <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
              Tenang, terukur, dan kolaboratif dari awal hingga akhir.
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-[var(--pub-secondary)]">
            Kami merapikan alur komunikasi, revisi, dan dokumentasi supaya Anda bisa fokus
            menumbuhkan bisnis tanpa repot mengejar file di ruang chat.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal variant="scale">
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
      </ScrollReveal>
    </section>
  );
}
