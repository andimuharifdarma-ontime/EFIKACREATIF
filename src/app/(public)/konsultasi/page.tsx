import { ConsultationForm } from "@/features/public-site/components/ConsultationForm";

export default async function ConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ layanan?: string }>;
}) {
  const { layanan } = await searchParams;

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[64px] space-y-7">
        <div className="space-y-2.5">
          <span className="inline-flex rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
            Alur Order 2 (Tanpa Meeting) · Tanpa Wajib Buat Akun
          </span>
          <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--pub-ink)]">
            Ajukan Kebutuhan Proyek Anda
          </h1>
          <p className="max-w-3xl text-[15px] leading-[1.55] text-[var(--pub-secondary)]">
            Isi ringkasan kebutuhan di bawah ini untuk menerima estimasi awal. Data langsung
            tercatat sebagai Lead untuk ditindaklanjuti Admin.
          </p>
        </div>

        <ConsultationForm initialService={layanan} />
      </section>
    </div>
  );
}
