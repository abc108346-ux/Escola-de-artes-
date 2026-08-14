import { FadeIn } from './FadeIn';

export function Bastidores() {
  const images = [
    { src: 'https://i.postimg.cc/vDPPYFdN/Save-Clip-App-764540143-18108236869957346-7630997006948735557-n-jpg.webp', styles: 'col-span-12 md:col-span-7 h-[300px] md:h-[500px]' },
    { src: 'https://i.postimg.cc/V577fQcx/Save-Clip-App-765051976-18108836857957346-7717238391771238957-n-jpg.webp', styles: 'col-span-6 md:col-span-5 h-[200px] md:h-[400px] md:mt-[100px]' },
    { src: 'https://i.postimg.cc/nMddFbt5/Save-Clip-App-765159031-18108836848957346-1136275015168813327-n-jpg.webp', styles: 'col-span-6 md:col-span-4 h-[250px] md:h-[450px] md:-mt-[50px] z-10' },
    { src: 'https://i.postimg.cc/7bBBH8yj/Save-Clip-App-765887168-18108836830957346-6823626226565327501-n-jpg.webp', styles: 'col-span-12 md:col-span-8 h-[350px] md:h-[600px]' },
    { src: 'https://i.postimg.cc/7bBBH8yd/Save-Clip-App-767641451-18108836818957346-5172198876203383188-n-jpg.webp', styles: 'col-span-12 md:col-span-12 h-[300px] md:h-[500px] md:-mt-[100px] md:w-3/4 mx-auto' },
  ];

  return (
    <section id="bastidores" className="py-24 md:py-32 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <FadeIn>
            <h2 className="text-[40px] md:text-[70px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter">
              Por Trás <br className="hidden md:block"/> da Cena
            </h2>
          </FadeIn>
          <FadeIn delay={0.2} className="max-w-sm">
            <p className="text-brand-gray/80 text-xl italic border-l-2 border-brand-orange pl-6 py-2">
              Processos, encontros, experimentações e momentos que fazem parte da criação.
            </p>
          </FadeIn>
        </div>

        {/* Masonry / Asymmetrical overlapping gallery */}
        <div className="grid grid-cols-12 gap-4 md:gap-8 relative">
          {/* Decorative artistic background brush */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl brush-stroke-green opacity-20 pointer-events-none z-0" />

          {images.map((img, index) => (
            <FadeIn 
              key={index} 
              delay={0.1 * index}
              className={`${img.styles} overflow-hidden group relative shadow-xl`}
            >
              <div className="absolute inset-0 bg-brand-teal/20 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none" />
              <img 
                src={img.src} 
                alt="Bastidores" 
                className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)]"
                loading="lazy"
              />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
