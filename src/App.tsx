import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, Music2, Volume2, VolumeX } from 'lucide-react';
import { FloatingPetals } from './components/FloatingPetals';

import { Countdown } from './components/Countdown';
import { HappyCouple } from './components/HappyCouple';
import { HomecomingDetails } from './components/HomecomingDetails';

import { NoteFromUs } from './components/NoteFromUs';
// Removed Timeline import

import { RSVPForm } from './components/RSVPForm';
import { Wishes } from './components/Wishes';
import { Footer } from './components/Footer';
import { IntroVideo } from './components/IntroVideo';
import { IntroOverlay } from './components/IntroOverlay';

import { HeroContent } from './components/HeroContent';
import { CornerFlowers } from './components/CornerFlowers';
import { Admin } from './components/Admin';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [showMain, setShowMain] = useState(false);

  if (window.location.pathname === '/admin') {
    return <Admin />;
  }
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const weddingDate = new Date('2027-02-11T09:00:00+05:30');

  // Browsers only allow sound after the guest's first tap, so this runs inside
  // that tap. isMusicPlaying is set by the <audio> onPlay event, only once it really plays.
  const startMusic = () => {
    const audio = audioRef.current;
    if (audio && audio.paused) {
      audio.play().catch(err => console.log("Audio play blocked: ", err));
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => console.log("Audio play blocked: ", err));
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  // Fallback: if the music didn't start from the Open Invitation tap, start it on the
  // guest's first tap or key press. Runs once, so pausing with the music button sticks.
  useEffect(() => {
    const events = ['pointerdown', 'touchend', 'keydown'] as const;
    const handleFirstInteraction = () => {
      startMusic();
      events.forEach(ev => window.removeEventListener(ev, handleFirstInteraction));
    };
    events.forEach(ev => window.addEventListener(ev, handleFirstInteraction, { passive: true }));
    return () => events.forEach(ev => window.removeEventListener(ev, handleFirstInteraction));
  }, []);

  return (
    <div className="relative min-h-screen font-sans selection:bg-[#7186C8] selection:text-white overflow-x-hidden bg-brand-ivory">
      <FloatingPetals />
      
      {/* Background Music */}
      <audio
        ref={audioRef}
        src="/paulyudin-wedding-485932.mp3"
        loop
        autoPlay
        preload="auto"
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      />

      <AnimatePresence mode="wait">
        {showIntro && (
          <motion.div 
            key="intro" 
            exit={{ opacity: 0 }} 
            transition={{ duration: 1 }}
            className="fixed inset-0 z-50"
          >
            <IntroOverlay
              onOpen={startMusic}
              onEnter={() => {
                setShowIntro(false);
                setShowMain(true);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {showMain && (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="relative z-10"
          >
            {/* Music Toggle Button */}
            <button
              onClick={toggleMusic}
              className="fixed bottom-8 right-8 z-[60] w-14 h-14 glass rounded-full flex items-center justify-center text-brand-gold-deep hover:bg-[#4E62A6] hover:text-white transition-all active:scale-90 shadow-2xl group"
            >
              <div className="absolute inset-0 rounded-full border border-[#7186C8]/40 scale-110 group-hover:scale-125 transition-transform" />
              {isMusicPlaying ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
            </button>



            <HeroContent />

            <Countdown targetDate={weddingDate} />

            <HappyCouple />



            <HomecomingDetails />



            <NoteFromUs />

            <RSVPForm />

            <Wishes />

            <Footer />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}

