import { FadeIn } from './FadeIn';
import { ArrowRight } from 'lucide-react';

export function Formacoes() {
  return (
    <section id="formacoes" className="py-24 md:py-32 bg-brand-teal/5 relative overflow-hidden">
      {/* Decorative SVG */}
      <svg className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" stroke="#0097B2" strokeWidth="2" fill="none" strokeDasharray="4 4" />
        <circle cx="50" cy="50" r="30" stroke="#F28C28" strokeWidth="1" fill="none" />
      </svg>

      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <FadeIn>
          <div className="flex items-center gap-4 mb-12">
            <div className="h-px bg-brand-teal flex-grow opacity-30" />
            <h2 className="text-[30px] md:text-[40px] font-black text-brand-gray uppercase tracking-widest">Formações</h2>
            <div className="h-px bg-brand-teal flex-grow opacity-30" />
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-12 gap-8 md:gap-16 items-center">
          <FadeIn delay={0.2} direction="right" className="md:col-span-5 relative">
            <div className="aspect-[3/4] bg-brand-gray/10 p-4 border border-brand-green/30 relative">
               <div className="absolute inset-0 brush-stroke-orange opacity-40 mix-blend-multiply" />
               <div className="w-full h-full border border-brand-teal/50 flex items-center justify-center relative z-10 p-8 text-center bg-brand-cream/80 backdrop-blur-sm">
                 <div>
                   <span className="font-serif italic text-brand-orange text-2xl md:text-3xl block mb-4">William</span>
                   <span className="font-sans font-black tracking-tighter text-4xl md:text-5xl text-brand-teal uppercase">Shakespeare</span>
                 </div>
               </div>
            </div>
            {/* Artistic pin/tape */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-brand-cream border border-brand-gray/20 shadow-sm rotate-[-2deg]" />
          </FadeIn>

          <FadeIn delay={0.4} direction="left" className="md:col-span-7">
            <span className="text-brand-orange font-bold tracking-widest uppercase text-sm mb-4 block">Inscrições Abertas</span>
            <h3 className="text-4xl md:text-5xl font-serif text-brand-teal mb-6 leading-tight">
              Oficina de Montagem Teatral
            </h3>
            
            <div className="mb-10 text-brand-gray/80 space-y-4 text-lg">
              <p>
                Mergulhe na obra de William Shakespeare através da prática de montagem teatral. Uma experiência imersiva de formação e criação.
              </p>
            </div>

            <a
              href="https://docs.google.com/forms/d/1qRUJ9QW8KoLX0zy-jb_BX_8p_FyqvyzzWcFwfAEoYWg/edit"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 bg-brand-teal text-brand-cream font-bold tracking-widest uppercase hover:bg-brand-gray transition-colors duration-300 group"
            >
              Quero me inscrever
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
