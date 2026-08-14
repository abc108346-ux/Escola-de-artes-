import { FadeIn } from './FadeIn';

export function AEscola() {
  return (
    <section id="escola" className="py-24 md:py-32 relative">
      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
        <FadeIn>
          <h2 className="text-[40px] md:text-[60px] leading-[1] font-black text-brand-gray uppercase tracking-tighter mb-8">
            Um espaço para criar, <br /> pensar e <span className="text-brand-teal">fazer cena.</span>
          </h2>
        </FadeIn>
        
        <FadeIn delay={0.2}>
          <p className="text-xl md:text-2xl text-brand-gray/80 font-light leading-relaxed mb-16">
            A <strong className="font-semibold text-brand-gray">Escola Livre de Artes da Cena</strong> é um espaço dedicado à formação, criação e pensamento teatral.
          </p>
        </FadeIn>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 relative">
          {/* Subtle background line behind the grid */}
          <div className="absolute top-1/2 left-0 w-full h-px bg-brand-green/30 -translate-y-1/2 hidden md:block" />
          
          {[
            { title: 'Teatro', desc: 'Prática e pesquisa' },
            { title: 'Dramaturgia', desc: 'Escrita em ação' },
            { title: 'Crítica', desc: 'Olhar e reflexão' },
            { title: 'Curadoria', desc: 'Pensamento do espaço' }
          ].map((item, index) => (
            <FadeIn key={item.title} delay={0.3 + index * 0.1} className="relative z-10 bg-brand-cream p-4 md:p-6 group">
              <div className="w-12 h-12 rounded-full border border-brand-teal flex items-center justify-center mx-auto mb-4 group-hover:bg-brand-teal transition-colors duration-500">
                <span className="text-brand-teal group-hover:text-brand-cream font-serif italic text-lg transition-colors duration-500">{index + 1}</span>
              </div>
              <h3 className="font-serif text-xl md:text-2xl text-brand-teal mb-2">{item.title}</h3>
              <p className="text-sm text-brand-gray uppercase tracking-widest">{item.desc}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
