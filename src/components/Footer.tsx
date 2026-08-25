export function Footer() {
  return (
    <footer id="contato" className="w-full bg-brand-gray text-brand-cream z-20 relative flex flex-col">
      <div className="flex flex-col md:flex-row items-center justify-between px-6 md:px-10 py-6 gap-6">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-10 text-center md:text-left">
          <a href="#inicio" className="bg-brand-cream rounded-xl shadow-sm border border-brand-teal/20 w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shrink-0 hover:brightness-110 transition-all overflow-hidden relative">
            <img src="https://i.postimg.cc/xCrzbxjr/IMG-20260809-WA0011.jpg" alt="Escola Livre de Artes da Cena" className="absolute inset-0 w-full h-full object-cover object-center mix-blend-multiply scale-110" />
          </a>
          <span className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase">Oficina de Montagem Teatral — Shakespeare</span>
          <a href="https://www.instagram.com/escolalivredeartesdacena/" target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold tracking-[0.2em] border-b border-brand-cream/30 pb-1 hover:border-brand-orange hover:text-brand-orange transition-colors">@escolalivredeartesdacena</a>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-6">
           <span className="text-[9px] uppercase tracking-widest font-medium opacity-50">Porto Alegre • Itinerante • Rio Grande do Sul</span>
           <div className="flex gap-2 hidden md:flex">
             <div className="w-2 h-2 rounded-full bg-brand-green"></div>
             <div className="w-2 h-2 rounded-full bg-brand-orange"></div>
             <div className="w-2 h-2 rounded-full bg-brand-teal"></div>
           </div>
        </div>
      </div>
      
      <div className="w-full border-t border-brand-cream/10 px-6 md:px-10 py-4 text-center">
        <span className="text-[9px] uppercase tracking-widest font-medium opacity-60">
          Produzido por{' '}
          <a 
            href="https://bwwebdesign.vercel.app" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-brand-orange hover:text-brand-cream transition-colors font-bold"
          >
            BW Bernardo Web design
          </a>
        </span>
      </div>
    </footer>
  );
}
