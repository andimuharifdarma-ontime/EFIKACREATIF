interface ConsultationEstimateCardProps {
  serviceCategory: string;
  targetDuration: string;
  selectedPrice: string;
}

export function ConsultationEstimateCard({
  serviceCategory,
  targetDuration,
  selectedPrice,
}: ConsultationEstimateCardProps) {
  return (
    <aside className="lg:col-span-4 rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 space-y-4 transition-colors duration-300">
      <h2 className="text-[17px] font-bold text-[var(--pub-ink)]">Estimasi Awal Otomatis</h2>
      <div className="h-px w-full bg-[var(--pub-border)]" />
      <div className="space-y-3 text-[13.5px]">
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[var(--pub-muted)]">Layanan</span>
          <span className="font-semibold text-[var(--pub-ink)] text-right">{serviceCategory}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[var(--pub-muted)]">Target Durasi</span>
          <span className="font-semibold text-[var(--pub-ink)] text-right">{targetDuration}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[var(--pub-muted)]">Patokan Harga Dasar</span>
          <span className="font-semibold text-[var(--pub-ink)] tabular-nums">{selectedPrice}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[var(--pub-muted)]">Skema Pembayaran</span>
          <span className="font-semibold text-[var(--pub-ink)]">DP 50% · Pelunasan 50%</span>
        </div>
      </div>
      <div className="h-px w-full bg-[var(--pub-border)]" />
      <div className="rounded-[12px] bg-[var(--pub-coral-soft)] p-4 space-y-1.5">
        <p className="text-[12.5px] font-bold text-[#ff4632]">
          Catatan Proses (Validasi Mitra)
        </p>
        <p className="text-[12.5px] leading-[1.5] text-[var(--pub-secondary)]">
          Jika Anda memilih diskusi langsung via WhatsApp/Meeting, tim Admin yang akan
          menginput brief ini — Anda tidak perlu mengisi ulang.
        </p>
      </div>
    </aside>
  );
}
