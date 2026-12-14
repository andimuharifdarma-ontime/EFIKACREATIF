const STEPS = [
  {
    num: "01",
    title: "Konsultasi Bebas Login",
    description:
      "Hubungi Admin via WhatsApp atau isi Form Mandiri tanpa wajib buat akun di awal.",
  },
  {
    num: "02",
    title: "Quotation PDF, SOP & DP",
    description:
      "Setelah deal, buka Tautan Khusus untuk setujui SOP/NDA, bayar DP 50%, & unduh Kuitansi.",
  },
  {
    num: "03",
    title: "Pantau di Client Portal",
    description:
      "Akun terima jadi dari Admin. Lacak milestone real-time, ajukan revisi, & unduh aset final .ZIP.",
  },
];

export function ProcessBentoSection() {
  return (
    <section className="w-full bg-[#f4ece6]">
      <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[56px] space-y-5">
        <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.015em] text-[#1c1c1e]">
          Alur Kerja Transparan (Tanpa Repot di Awal)
        </h2>

        <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="flex flex-col gap-2 rounded-[14px] border border-[#e4ddd6] bg-white p-[22px]"
            >
              <span className="text-[13px] font-bold text-[#ff4632]">{step.num}</span>
              <h3 className="text-[16px] font-bold text-[#1c1c1e]">{step.title}</h3>
              <p className="text-[13.5px] leading-[1.55] text-[#57534e]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
