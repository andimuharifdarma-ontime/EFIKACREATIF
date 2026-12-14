export function EditorialScrollRibbon() {
  return (
    <section
      aria-label="Prinsip craft Efika Creative"
      className="overflow-hidden border-y border-[var(--pub-border)] bg-[var(--pub-surface-soft)]/45 py-8 sm:py-11 select-none"
    >
      <div className="space-y-3">
        <div className="efika-scroll-drift-left flex items-center gap-6 whitespace-nowrap text-3xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] text-[var(--pub-ink)]/85">
          <span>Identitas yang Berkarakter</span>
          <span className="text-[#ff4632]">·</span>
          <span>Kemasan yang Bercerita</span>
          <span className="text-[#ff8528]">·</span>
          <span>Gerak Visual yang Hidup</span>
          <span className="text-[#0056f3]">·</span>
          <span>Identitas yang Berkarakter</span>
        </div>

        <div className="efika-scroll-drift-right flex items-center gap-6 whitespace-nowrap text-2xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.025em] text-[var(--pub-muted)]">
          <span>Good Journey is By Design</span>
          <span className="text-[#ff4632]">—</span>
          <span>Bandung Creative Studio</span>
          <span className="text-[#ff4632]">—</span>
          <span>Crafted for Growing Brands</span>
          <span className="text-[#ff4632]">—</span>
          <span>Good Journey is By Design</span>
        </div>
      </div>
    </section>
  );
}
