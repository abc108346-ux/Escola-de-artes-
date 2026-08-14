import { FadeIn } from './FadeIn';

export function Espetaculo() {
  const images = [
    { src: 'https://i.postimg.cc/1n3p2X4M/Save-Clip-App-769553675-18108842743957346-713777019540734331-n-jpg.webp', col: 'col-span-12 md:col-span-8', row: 'row-span-2' },
    { src: 'https://i.postimg.cc/WFYMvVJm/Save-Clip-App-770729883-18108842791957346-18294923159480497-n-jpg.webp', col: 'col-span-6 md:col-span-4', row: 'row-span-1' },
    { src: 'https://i.postimg.cc/bDVQhP29/Save-Clip-App-771024890-18108842890957346-6316216566240242091-n-jpg.webp', col: 'col-span-6 md:col-span-4', row: 'row-span-1' },
    { src: 'https://i.postimg.cc/r0wS3szC/Save-Clip-App-771939590-18108842908957346-6371178338395723974-n-jpg.webp', col: 'col-span-6 md:col-span-5', row: 'row-span-2' },
    { src: 'https://i.postimg.cc/Vrkjpv57/Save-Clip-App-772074683-18108842761957346-3203534193115687267-n-jpg.webp', col: 'col-span-6 md:col-span-7', row: 'row-span-1' },
    { src: 'https://i.postimg.cc/WFYMvVJ6/Save-Clip-App-772632176-18108842836957346-1907122097392656719-n-jpg.webp', col: 'col-span-6 md:col-span-4', row: 'row-span-1' },
    { src: 'https://i.postimg.cc/VrZj8wbX/Save-Clip-App-772685838-18108842782957346-4167921046901194354-n-jpg.webp', col: 'col-span-6 md:col-span-3', row: 'row-span-1' },
    { src: 'https://i.postimg.cc/S2xW3RjD/Save-Clip-App-772697523-18108842734957346-7732304818836760001-n-jpg.webp', col: 'col-span-12 md:col-span-12', row: 'row-span-1' },
  ];

  return (
    <section className="py-24 md:py-32 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <FadeIn>
          <span className="text-brand-orange font-bold uppercase tracking-[0.4em] text-xs mb-4 block">Espetáculo</span>
          <h2 className="text-[50px] md:text-[80px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter mb-4">
            SANGUE, OURO <br className="hidden md:block"/> E MEMÓRIA
          </h2>
          <h3 className="text-xl text-brand-gray/80 max-w-md italic border-l-2 border-brand-orange pl-6 py-2 mb-16">
            Experimento Boca de Ouro
          </h3>
        </FadeIn>

        {/* Asymmetrical Editorial Gallery */}
        <div className="grid grid-cols-12 gap-2 md:gap-4 auto-rows-[200px] md:auto-rows-[300px]">
          {images.map((img, index) => (
            <FadeIn 
              key={index} 
              delay={0.1 * index}
              className={`${img.col} ${img.row} overflow-hidden rounded-sm grayscale hover:grayscale-0 transition-all duration-500 shadow-xl group relative bg-black`}
            >
              <img 
                src={img.src} 
                alt="Cena do espetáculo" 
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                loading="lazy"
              />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
