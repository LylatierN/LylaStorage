import Image from 'next/image';

/** One entry of public/data.json. Without an image, the title and subtitle fill the slide. */
export interface Slide {
  title: string;
  subtitle?: string;
  image?: string;
}

interface Props {
  slides: Slide[];
  current: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function SlideView({ slides, current, onPrev, onNext }: Props) {
  const slide = slides[current];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
      {/* Click zones: left half = prev, right half = next. Must stay above everything else on the slide. */}
      <div className="absolute inset-y-0 left-0 w-1/2 z-30 cursor-w-resize" onClick={onPrev} />
      <div className="absolute inset-y-0 right-0 w-1/2 z-30 cursor-e-resize" onClick={onNext} />
      <div className="absolute top-8 right-8 z-20 bg-black/50 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
        <p className="text-white text-lg font-semibold">{current + 1} / {slides.length}</p>
      </div>
      {slide && (
        <div className="absolute top-8 left-16 z-20 bg-gradient-to-r from-blue-600/80 to-purple-600/80 backdrop-blur-sm px-8 py-4 rounded-2xl border border-white/30 shadow-2xl">
          <h2 className="text-white text-2xl font-bold drop-shadow-lg">{slide.title}</h2>
        </div>
      )}
      <div className="relative z-10 w-full h-full flex items-center justify-center p-16">
        {slide && (
          slide.image ? (
            <div className="relative w-full h-full max-w-7xl">
              <Image src={slide.image} alt={slide.title} fill className="object-contain drop-shadow-2xl" priority />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-8 text-center">
              <h1 className="text-8xl font-bold text-white drop-shadow-2xl">{slide.title}</h1>
              {slide.subtitle && (
                <p className="text-5xl text-amber-200 font-semibold drop-shadow-lg">{slide.subtitle}</p>
              )}
            </div>
          )
        )}
      </div>
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-3">
        {slides.map((_, index) => (
          <div key={index} className={`h-3 rounded-full transition-all duration-300 ${index === current ? 'w-12 bg-blue-500' : 'w-3 bg-white/30'}`} />
        ))}
      </div>
    </div>
  );
}
