import { Link } from 'react-router-dom';
import { siteEditorial } from '../../config/siteEditorial';

export default function ClassicHomeHero() {
  const { hero } = siteEditorial;

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center justify-center px-6 pt-28 pb-16 text-center bg-[#0D2B22]"
    >
      <img
        src={hero.backdropImage}
        alt={siteEditorial.brand}
        className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0D2B22]/35 via-[#0D2B22]/35 to-[#0D2B22]/55"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-center gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#FAF7F2]/90 drop-shadow">
          {hero.eyebrow}
        </p>

        <h1
          style={{ fontFamily: "'Italiana', Georgia, serif" }}
          className="text-4xl sm:text-6xl md:text-7xl font-normal leading-[1.06] text-[#FAF7F2] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
        >
          <span className="block">{hero.headingLine1}</span>
          <span className="block">{hero.headingLine2}</span>
        </h1>

        <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#FAF7F2]/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">
          {hero.subtitle}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
          <Link
            to={hero.primaryCta.to}
            className="inline-flex h-12 min-w-[220px] items-center justify-center rounded-full bg-[#D8BE96] px-7 text-xs font-semibold tracking-[0.16em] text-[#0D2B22] shadow-md transition hover:bg-[#E5CFAF]"
          >
            {hero.primaryCta.label}
          </Link>
          <Link
            to={hero.secondaryCta.to}
            className="inline-flex h-12 min-w-[220px] items-center justify-center rounded-full bg-[#6E675C]/85 border border-[#FAF7F2]/35 px-7 text-xs font-semibold tracking-[0.16em] text-[#FAF7F2] backdrop-blur-sm transition hover:bg-[#0D2B22]/85"
          >
            {hero.secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
