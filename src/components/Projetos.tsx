import { FadeIn } from './FadeIn';
import { ExternalLink } from 'lucide-react';

export function Projetos() {
  const projetos = [
    {
      title: 'Núcleo de Dramaturgia',
      desc: 'Um espaço de investigação e criação de textos teatrais contemporâneos.',
      link: 'https://www.instagram.com/nucleodedramaturgia?igsh=b20zNWpobWVlNGxh',
      color: 'border-brand-teal',
      bgHover: 'hover:bg-brand-teal',
      textHover: 'group-hover:text-brand-cream'
    },
    {
      title: 'Olhares da Cena',
      desc: 'Pensamento crítico, curatorial e análise de espetáculos.',
      link: 'https://www.instagram.com/olharesdacena?igsh=bTg2aWVnazhpYm1l',
      color: 'border-brand-orange',
      bgHover: 'hover:bg-brand-orange',
      textHover: 'group-hover:text-brand-cream'
    }
  ];

  return (
    <section id="projetos" className="py-24 md:py-32 relative">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <FadeIn>
          <h2 className="text-[30px] md:text-[40px] font-black text-brand-gray uppercase tracking-widest mb-16 text-center">
            Projetos da Escola
          </h2>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-8 md:gap-16">
          {projetos.map((projeto, index) => (
            <FadeIn key={projeto.title} delay={0.2 + index * 0.2}>
              <a 
                href={projeto.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`block h-full p-8 md:p-12 border ${projeto.color} transition-all duration-500 group ${projeto.bgHover} relative overflow-hidden`}
              >
                {/* Decorative background number */}
                <span className="absolute -right-4 -bottom-8 text-[120px] font-black text-brand-gray opacity-5 group-hover:opacity-20 transition-opacity duration-500 select-none">
                  0{index + 1}
                </span>

                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <h3 className={`text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tighter mb-4 ${projeto.textHover} transition-colors duration-500`}>
                      {projeto.title}
                    </h3>
                    <p className={`text-brand-gray/80 leading-relaxed ${projeto.textHover} transition-colors duration-500`}>
                      {projeto.desc}
                    </p>
                  </div>
                  <div className={`mt-12 flex items-center gap-2 text-sm font-bold tracking-widest uppercase text-brand-teal ${projeto.textHover} transition-colors duration-500`}>
                    Conhecer <ExternalLink size={16} />
                  </div>
                </div>
              </a>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
