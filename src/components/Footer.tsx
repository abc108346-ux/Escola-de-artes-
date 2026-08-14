export function Footer() {
  return (
    <footer id="contato" className="w-full bg-brand-gray text-brand-cream flex flex-col md:flex-row items-center justify-between px-6 md:px-10 py-6 gap-6 z-20 relative">
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-10 text-center md:text-left">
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
    </footer>
  );
}
