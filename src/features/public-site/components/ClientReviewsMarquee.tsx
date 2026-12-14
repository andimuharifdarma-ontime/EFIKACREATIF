const ROW_ONE = [
  {
    quote:
      "Kemasan pouch Kopi Senja langsung menonjol di rak ritel modern. Revisi di Portal Klien juga rapi, tidak ada catatan yang tenggelam di grup chat.",
    name: "Andi Pratama",
    role: "Founder · Kopi Senja Roastery",
    initials: "AP",
    accent: "#ff4632",
  },
  {
    quote:
      "Opsi Guard NDA sangat membantu karena produk skincare kami belum rilis publik. Semua file master CMYK langsung rapi begitu lunas.",
    name: "Nadia Kusuma",
    role: "Brand Lead · Bloom Botanical",
    initials: "NK",
    accent: "#ff8528",
  },
  {
    quote:
      "Alurnya enak banget: tanpa bikin akun dulu di awal, diskusi WA cepat, deal lewat link SOP, lalu akun Portal Klien langsung terima jadi.",
    name: "Siti Rahma",
    role: "Owner · Dapoer Rasa Nusantara",
    initials: "SR",
    accent: "#0056f3",
  },
];

const ROW_TWO = [
  {
    quote:
      "Video animasi 2D 60 detik dari tim Efika menaikkan retensi iklan digital kami berkali-kali lipat. Storyboard sampai voiceover sangat terarah.",
    name: "Dr. Bima Putra",
    role: "Product Head · Nutrify Indonesia",
    initials: "BP",
    accent: "#15803d",
  },
  {
    quote:
      "Brand guideline 32 halaman dan template sosial medianya mempermudah tim internal kami produksi konten harian tanpa menebak warna lagi.",
    name: "Rina Wulandari",
    role: "Co-Founder · Ruang Tumbuh",
    initials: "RW",
    accent: "#ff4632",
  },
  {
    quote:
      "Transparansi milestone 5 tahap bikin kami tenang memantau tenggat launching. Begitu selesai 100% dan pelunasan sah, Master .ZIP langsung terbuka.",
    name: "Reza Mahendra",
    role: "Director · Solstice Coffee",
    initials: "RM",
    accent: "#ff8528",
  },
];

function ReviewCard({ item }: { item: (typeof ROW_ONE)[number] }) {
  return (
    <div className="w-[340px] sm:w-[400px] shrink-0 rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 flex flex-col justify-between gap-5">
      <p className="text-[14.5px] leading-[1.6] text-[var(--pub-ink)]">
        &ldquo;{item.quote}&rdquo;
      </p>
      <div className="flex items-center gap-3">
        <div className="flex items-center -space-x-2">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold text-white ring-2 ring-[var(--pub-surface)]"
            style={{ backgroundColor: item.accent }}
          >
            {item.initials}
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] text-[10px] font-bold text-[var(--pub-ink)]">
            EFK
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-bold text-[var(--pub-ink)]">{item.name}</p>
          <p className="truncate text-[12px] text-[var(--pub-muted)]">{item.role}</p>
        </div>
      </div>
    </div>
  );
}

export function ClientReviewsMarquee() {
  return (
    <section className="py-14 lg:py-20 space-y-8 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[72px] space-y-2">
        <span className="inline-flex rounded-full border border-[var(--pub-border)] px-3 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
          (Ulasan Klien)
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[var(--pub-ink)]">
          Kata brand yang bertumbuh bersama Efika.
        </h2>
      </div>

      <div className="space-y-4">
        <div className="efika-marquee-wrap efika-marquee-mask overflow-hidden">
          <div className="efika-marquee-track-left gap-4">
            {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
              <ReviewCard key={`r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="efika-marquee-wrap efika-marquee-mask overflow-hidden">
          <div className="efika-marquee-track-right gap-4">
            {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
              <ReviewCard key={`r2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
