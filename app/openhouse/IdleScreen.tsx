import Image from 'next/image';
import Link from 'next/link';

/** Waiting screen with the CPE and SKE QR codes. Click anywhere to start. */
export default function IdleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center" onClick={onStart}>
      <Link
        href="/"
        onClick={(e) => e.stopPropagation()}
        className="absolute top-4 left-4 z-20 p-2 text-sm font-medium text-white/80 hover:text-white hover:underline underline-offset-4"
      >
        ← Home
      </Link>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-800/30 via-transparent to-transparent" />
      <div className="absolute top-20 left-20 w-20 h-20 border-4 border-amber-300/30 rounded-lg animate-float" />
      <div className="absolute top-40 right-32 w-16 h-16 border-4 border-blue-300/30 rounded-full animate-float-reverse" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-32 left-40 w-24 h-24 border-4 border-purple-300/30 rotate-45 animate-float-slow" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-20 right-20 w-20 h-20 border-4 border-pink-300/30 rounded-lg animate-float" style={{ animationDelay: '0.5s' }} />
      <div className="relative z-10 max-w-7xl mx-auto px-8">
        <div className="text-center mb-16">
          <h1 className="text-7xl font-bold text-white mb-4 drop-shadow-2xl animate-fade-in-out">คณะวิศวกรรมศาสตร์</h1>
          <p className="text-3xl text-amber-200 font-semibold">มหาวิทยาลัยเกษตรศาสตร์</p>
        </div>
        <div className="flex items-center justify-center gap-24">
          <div className="flex flex-col items-center gap-6 transform hover:scale-105 transition-transform duration-300">
            <h2 className="text-5xl font-bold text-amber-300 mb-4 drop-shadow-lg">หลักสูตร CPE</h2>
            <div className="bg-white p-10 rounded-3xl shadow-2xl border-4 border-amber-300 animate-pulse-glow">
              <Image src="/cpe.png" alt="CPE QR Code" width={400} height={400} className="object-contain" priority />
            </div>
            <p className="text-xl text-gray-200 font-medium">วิศวกรรมคอมพิวเตอร์</p>
          </div>
          <div className="flex flex-col items-center gap-6 transform hover:scale-105 transition-transform duration-300">
            <h2 className="text-5xl font-bold text-amber-300 mb-4 drop-shadow-lg">หลักสูตร SKE</h2>
            <div className="bg-white p-10 rounded-3xl shadow-2xl border-4 border-amber-300 animate-pulse-glow" style={{ animationDelay: '1.5s' }}>
              <Image src="/ske.png" alt="SKE QR Code" width={400} height={400} className="object-contain" priority />
            </div>
            <p className="text-xl text-gray-200 font-medium">วิศวกรรมซอฟต์แวร์และความรู้</p>
          </div>
        </div>
      </div>
    </div>
  );
}
