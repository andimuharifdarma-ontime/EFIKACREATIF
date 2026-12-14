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
    <aside className="lg:col-span-4 rounded-[16px] border border-[#e4ddd6] bg-white p-6 space-y-4">
      <h2 className="text-[17px] font-bold text-[#1c1c1e]">Estimasi Awal Otomatis</h2>
      <div className="h-px w-full bg-[#e4ddd6]" />
      <div className="space-y-3 text-[13.5px]">
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[#8a847d]">Layanan</span>
          <span className="font-semibold text-[#1c1c1e] text-right">{serviceCategory}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[#8a847d]">Target Durasi</span>
          <span className="font-semibold text-[#1c1c1e] text-right">{targetDuration}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[#8a847d]">Patokan Harga Dasar</span>
          <span className="font-semibold text-[#1c1c1e] tabular-nums">{selectedPrice}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[13px] text-[#8a847d]">Skema Pembayaran</span>
          <span className="font-semibold text-[#1c1c1e]">DP 50% · Pelunasan 50%</span>
        </div>
      </div>
      <div className="h-px w-full bg-[#e4ddd6]" />
      <div className="rounded-[12px] bg-[#fff1ee] p-4 space-y-1.5">
        <p className="text-[12.5px] font-bold text-[#ff4632]">
          Catatan Proses (Validasi Mitra)
        </p>
        <p className="text-[12.5px] leading-[1.5] text-[#57534e]">
          Jika Anda memilih diskusi langsung via WhatsApp/Meeting, tim Admin yang akan
          menginput brief ini — Anda tidak perlu mengisi ulang.
        </p>
      </div>
    </aside>
  );
}
