import { motion, useScroll, useTransform } from 'motion/react';
import { FadeIn } from './FadeIn';
import { useRef } from 'react';

export function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <section ref={ref} id="inicio" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-32 pb-16 md:pt-44 md:pb-24">
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full flex flex-col items-center text-center">
        
        <FadeIn delay={0.2} direction="down" className="mb-4">
          <span className="text-brand-orange text-xs font-bold uppercase tracking-[0.4em]">📍 Itinerante | RS</span>
        </FadeIn>

        <FadeIn delay={0.4}>
          <h1 className="text-[60px] md:text-[84px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter mb-6">
            Escola Livre<br/><span className="text-brand-teal">de Artes</span> da Cena
          </h1>
        </FadeIn>

        <FadeIn delay={0.6} className="max-w-2xl mx-auto flex flex-col items-center">
          <p className="text-xl text-brand-gray/80 max-w-md italic border-l-2 border-brand-orange pl-6 py-2 mb-8 text-left self-center">
            Formação, criação e pensamento teatral. Um espaço para criar, pensar e fazer cena.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8 text-[11px] font-bold tracking-[0.2em] text-brand-gray mt-2">
            <span className="px-3 py-1 border border-brand-gray/20">TEATRO</span>
            <span className="px-3 py-1 border border-brand-gray/20">DRAMATURGIA</span>
            <span className="px-3 py-1 border border-brand-gray/20">CRÍTICA</span>
            <span className="px-3 py-1 border border-brand-gray/20">CURADORIA</span>
          </div>
        </FadeIn>

        <FadeIn delay={0.8} className="mt-10 flex flex-col sm:flex-row gap-4">
          <a
            href="#escola"
            className="border-2 border-brand-gray text-brand-gray px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-gray hover:text-brand-cream transition-colors duration-300"
          >
            Conheça a Escola
          </a>
          <a
            href="#formacoes"
            className="bg-brand-teal text-white px-8 py-3 text-xs uppercase font-bold tracking-widest shadow-xl shadow-brand-teal/20 hover:brightness-110 transition-all duration-300"
          >
            Ver Formações
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
