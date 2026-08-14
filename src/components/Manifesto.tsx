import { FadeIn } from './FadeIn';

export function Manifesto() {
  return (
    <section className="py-32 md:py-48 relative flex items-center justify-center text-center overflow-hidden bg-brand-gray">
      {/* Background with blend modes */}
      <div className="absolute inset-0 bg-brand-teal mix-blend-multiply opacity-80" />
      <div className="absolute inset-0 texture-paper opacity-30 mix-blend-overlay" />
      <div className="absolute inset-0 brush-stroke-orange opacity-40 mix-blend-color-burn" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12">
        <FadeIn>
          <h2 className="text-[50px] md:text-[100px] leading-[0.8] text-brand-cream font-black tracking-tighter mb-8 uppercase">
            FORMAÇÃO.<br />
            CRIAÇÃO.<br />
            PENSAMENTO.
          </h2>
        </FadeIn>
        
        <FadeIn delay={0.2}>
          <p className="text-xl md:text-3xl font-black text-brand-orange mt-8 uppercase tracking-[0.2em] border-t-2 border-brand-orange pt-8 inline-block">
            A cena é lugar de encontro, criação e transformação.
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
