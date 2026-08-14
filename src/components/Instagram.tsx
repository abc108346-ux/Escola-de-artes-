import { FadeIn } from './FadeIn';
import { Instagram as InstagramIcon } from 'lucide-react';

export function Instagram() {
  return (
    <section className="py-24 bg-brand-cream relative border-t border-brand-green/20">
      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
        <FadeIn>
          <div className="w-16 h-16 rounded-full bg-brand-teal/10 flex items-center justify-center mx-auto mb-6">
            <InstagramIcon size={32} className="text-brand-teal" />
          </div>
          <h2 className="text-[30px] md:text-[50px] font-black text-brand-gray uppercase tracking-tighter mb-2">@escolalivredeartesdacena</h2>
          <p className="text-brand-gray/70 mb-10 font-bold uppercase tracking-[0.2em] text-xs">Acompanhe nossos processos no Instagram</p>
          
          <a 
            href="https://www.instagram.com/escolalivredeartesdacena/" 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 border-2 border-brand-teal text-brand-teal px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-teal hover:text-brand-cream transition-colors duration-300"
          >
            Seguir no Instagram
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
