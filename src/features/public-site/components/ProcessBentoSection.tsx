const STEPS = [
  {
    num: "01",
    badge: "STEP 01 · BEBAS LOGIN",
    title: "Eksplorasi & Diskusi Brief",
    description:
      "Jelajahi layanan, portofolio, atau tanya Efika AI 24/7 tanpa login. Lanjut diskusi langsung via WhatsApp Admin atau kirim Form Brief Mandiri.",
    accent: "#FF4632",
  },
  {
    num: "02",
    badge: "STEP 02 · TAUTAN KHUSUS",
    title: "Deal, Setuju SOP & DP 50%",
    description:
      "Setelah sepakat, Admin mengirimkan Tautan Khusus berisi Quotation PDF, persetujuan SOP/NDA, dan unggah DP 50%. Begitu diverifikasi, akun Portal Klien otomatis aktif.",
    accent: "#0056F3",
  },
  {
    num: "03",
    badge: "STEP 03 · PORTAL TRANSPARAN",
    title: "Produksi, Revisi & Master File",
    description:
      "Pantau progres real-time, tinjau draft view-only, dan ajukan revisi langsung ke Tim Desain. Setelah desain 100% & lunas, Master File .ZIP / Figma / Drive otomatis terbuka.",
    accent: "#FF8528",
  },
];

export function ProcessBentoSection() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-2xl space-y-2 mb-10">
        <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
          [ 02 ] Cara Kerja Terstruktur
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-efika-ink">
          Alur jelas dari ide awal sampai file siap cetak.
        </h2>
      </div>

      <div className="overflow-hidden rounded-3xl border border-efika-border bg-white grid divide-y lg:divide-y-0 lg:divide-x divide-efika-border lg:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.num} className="p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide"
                style={{
                  backgroundColor: `${step.accent}14`,
                  color: step.accent,
                }}
              >
                {step.badge}
              </span>
              <span className="text-3xl font-extrabold tabular-nums text-efika-border-strong">
                {step.num}
              </span>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold tracking-tight text-efika-ink">
                {step.title}
              </h3>
              <p className="text-sm text-efika-secondary leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
