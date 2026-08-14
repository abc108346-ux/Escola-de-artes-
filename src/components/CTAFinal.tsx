import { FadeIn } from './FadeIn';

export function CTAFinal() {
  return (
    <section className="py-32 md:py-40 relative border-t border-brand-gray/10">
      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
        <FadeIn>
          <h2 className="text-[50px] md:text-[80px] leading-[0.9] text-brand-gray font-black tracking-tighter uppercase mb-12">
            A CENA COMEÇA COM <br className="hidden md:block"/> UM ENCONTRO.
          </h2>
        </FadeIn>
        
        <FadeIn delay={0.2} className="flex flex-col sm:flex-row gap-6 justify-center">
          <a
            href="#formacoes"
            className="bg-brand-teal text-white px-8 py-3 text-xs uppercase font-bold tracking-widest shadow-xl shadow-brand-teal/20 hover:brightness-110 transition-all duration-300"
          >
            Ver Formações
          </a>
          <a
            href="https://www.instagram.com/escolalivredeartesdacena/"
            target="_blank"
            rel="noopener noreferrer"
            className="border-2 border-brand-gray text-brand-gray px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-gray hover:text-brand-cream transition-colors duration-300 bg-transparent"
          >
            Instagram
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
