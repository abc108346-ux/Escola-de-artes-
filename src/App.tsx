import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AEscola } from './components/AEscola';
import { Formacoes } from './components/Formacoes';
import { Projetos } from './components/Projetos';
import { Espetaculo } from './components/Espetaculo';
import { Bastidores } from './components/Bastidores';
import { Manifesto } from './components/Manifesto';
import { Instagram } from './components/Instagram';
import { CTAFinal } from './components/CTAFinal';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen relative selection:bg-brand-teal selection:text-brand-cream overflow-hidden">
      {/* Global paper texture overlay for the entire site body to unify the aesthetic */}
      <div className="fixed inset-0 pointer-events-none texture-paper opacity-40 mix-blend-multiply z-50" />

      {/* Bold Typography Theme Background Blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] rounded-full blur-[80px] bg-brand-orange/15"></div>
        <div className="absolute top-1/2 -right-20 w-[350px] h-[350px] rounded-full blur-[90px] bg-brand-green/20"></div>
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[100px] blur-[60px] bg-brand-teal/10"></div>
      </div>
      
      <div className="relative z-10">
        <Navbar />
        
        <main>
          <Hero />
          <AEscola />
          <Formacoes />
          <Projetos />
          <Espetaculo />
          <Bastidores />
          <Manifesto />
          <Instagram />
          <CTAFinal />
        </main>

        <Footer />
      </div>
    </div>
  );
}

