'use client';

import { useEffect, useState, useRef } from 'react';
import { getPusherClient } from '@/lib/pusher';
import type PusherClient from 'pusher-js';
import IdleScreen from './IdleScreen';
import SlideView, { type Slide } from './SlideView';

type TransitionState = 'none' | 'idle-to-first' | 'last-to-idle';

export default function OpenhouseSlide() {
  const [currentSlide, setCurrentSlide] = useState(-1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionType, setTransitionType] = useState<TransitionState>('none');
  const [slides, setSlides] = useState<Slide[]>([]);
  const pusherRef = useRef<PusherClient | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [nextSlideQueued, setNextSlideQueued] = useState<number | null>(null);

  useEffect(() => {
    fetch('/data.json')
      .then((res) => res.json())
      .then((data) => setSlides(data))
      .catch((err) => console.error('Error loading slides:', err));

    if (process.env.NEXT_PUBLIC_PUSHER_KEY) {
      pusherRef.current = getPusherClient();
      const channel = pusherRef.current.subscribe('slides-channel');
      return () => { channel.unsubscribe(); };
    }
  }, []);

  const handleVideoEnd = () => {
    if (transitionType === 'idle-to-first') {
      setCurrentSlide(nextSlideQueued !== null ? nextSlideQueued : 0);
      setIsTransitioning(false);
      setTransitionType('none');
      setNextSlideQueued(null);
    } else if (transitionType === 'last-to-idle') {
      setCurrentSlide(-1);
      setIsTransitioning(false);
      setTransitionType('none');
      setNextSlideQueued(null);
    }
  };

  const skipVideo = () => {
    if (videoRef.current) videoRef.current.pause();
    handleVideoEnd();
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    if (isTransitioning) {
      if (transitionType === 'idle-to-first') {
        const queued = nextSlideQueued !== null ? nextSlideQueued : 0;
        if (queued < slides.length - 1) setNextSlideQueued(queued + 1);
      }
      return;
    }
    if (currentSlide === -1) {
      setIsTransitioning(true);
      setTransitionType('idle-to-first');
      setNextSlideQueued(null);
      videoRef.current?.play();
    } else if (currentSlide >= 0 && currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else if (currentSlide === slides.length - 1) {
      setIsTransitioning(true);
      setTransitionType('last-to-idle');
      videoRef.current?.play();
    }
  };

  const handlePrev = () => {
    if (slides.length === 0 || isTransitioning) return;
    if (currentSlide > 0) setCurrentSlide(currentSlide - 1);
    else if (currentSlide === 0) setCurrentSlide(-1);
  };

  const handleReset = () => {
    if (isTransitioning) return;
    setCurrentSlide(-1);
    setTransitionType('none');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (isTransitioning) skipVideo();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides, currentSlide, isTransitioning, transitionType, nextSlideQueued]);

  useEffect(() => {
    if (!pusherRef.current || !process.env.NEXT_PUBLIC_PUSHER_KEY) return;
    const channel = pusherRef.current.subscribe('slides-channel');

    const handleSlideChange = (data: { action: string }) => {
      if (data.action === 'next') {
        if (isTransitioning && transitionType !== 'none') skipVideo();
        else handleNext();
      } else if (data.action === 'prev') {
        handlePrev();
      } else if (data.action === 'reset') {
        handleReset();
      } else if (data.action === 'skip') {
        skipVideo();
      }
    };

    channel.bind('slide-change', handleSlideChange);
    return () => { channel.unbind('slide-change', handleSlideChange); };
  }, [slides, currentSlide, isTransitioning, transitionType, nextSlideQueued]);

  if (isTransitioning && transitionType !== 'none') {
    const videoSrc = transitionType === 'idle-to-first' ? '/videos/intro.mp4' : '/videos/outro.mp4';
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-black cursor-pointer" onClick={skipVideo}>
        <video ref={videoRef} src={videoSrc} className="w-full h-full object-cover" onEnded={handleVideoEnd} autoPlay playsInline />
      </div>
    );
  }

  if (currentSlide === -1) return <IdleScreen onStart={handleNext} />;

  return <SlideView slides={slides} current={currentSlide} onPrev={handlePrev} onNext={handleNext} />;
}
