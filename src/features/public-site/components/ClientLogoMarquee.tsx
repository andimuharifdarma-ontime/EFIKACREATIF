const PARTNER_BRANDS = [
  "Kopi Senja Roastery",
  "Bloom Botanical",
  "Dapoer Rasa Nusantara",
  "Solstice Coffee",
  "Nutrify Indonesia",
  "Ruang Tumbuh",
  "Luna Studio",
  "Space Studio",
];

export function ClientLogoMarquee() {
  const repeated = [...PARTNER_BRANDS, ...PARTNER_BRANDS];

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-[72px]">
      <div className="space-y-4">
        <p className="text-center text-[12px] font-medium tracking-wider uppercase text-[var(--pub-muted)]">
          Dipercaya oleh brand &amp; tim bertumbuh di Indonesia
        </p>

        <div className="efika-marquee-wrap efika-marquee-mask overflow-hidden py-2">
          <div className="efika-marquee-track-left gap-10">
            {repeated.map((brand, idx) => (
              <div
                key={`${brand}-${idx}`}
                className="inline-flex items-center gap-3 whitespace-nowrap text-[17px] font-bold tracking-tight text-[var(--pub-muted)] transition-colors hover:text-[var(--pub-ink)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff4632]/70" />
                <span>{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
