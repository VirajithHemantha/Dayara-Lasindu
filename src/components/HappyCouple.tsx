import React from 'react';
import { motion } from 'motion/react';
import { Bloom, SkyHeading, SkyOrnament } from './SkyDecor';

const Person: React.FC<{ name: string; role: string; parents: React.ReactNode }> = ({ name, role, parents }) => (
  <div className="flex-1 min-w-0 w-full text-center">
    <h3 className="font-serif text-[#2F3C6E] text-3xl sm:text-4xl md:text-5xl tracking-[0.12em] sm:tracking-[0.15em] uppercase break-words">{name}</h3>
    <SkyOrnament label={role} className="my-4 [&>div]:w-8 sm:[&>div]:w-16 md:[&>div]:w-24" />
    <p className="font-serif text-ink text-sm sm:text-base md:text-lg leading-relaxed italic px-2 sm:px-0">{parents}</p>
  </div>
);

const cardClass =
  'w-full max-w-2xl glass-sky rounded-[32px] px-5 py-10 sm:p-12 flex flex-col items-center';

export const HappyCouple: React.FC = () => {
  return (
    <section
      aria-label="The happy couple"
      className="w-full py-24 md:py-32 relative overflow-hidden flex items-center justify-center min-h-[100dvh] bg-[#DEE3F5]"
      style={{
        backgroundImage: `url('/sky/chiffon-frame.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-white/25" />
      <Bloom variant={2} className="w-28 md:w-40 -top-4 -right-6 md:right-10 opacity-90" />
      <Bloom variant={1} className="w-24 md:w-36 bottom-6 -left-6 md:left-8" delay={0.3} />

      <div className="container px-4 md:px-8 mx-auto relative z-10 flex flex-col items-center max-w-4xl">
        <motion.div
          className="text-center mb-14 md:mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
        >
          <SkyHeading className="text-6xl md:text-8xl">The Happy<br />Couple</SkyHeading>
          <p className="mt-5 font-serif italic text-ink text-lg md:text-2xl leading-snug">
            What began as a moment<br />became our forever
          </p>
          <SkyOrnament className="mt-6" />
        </motion.div>

        <motion.div
          className={`${cardClass} mb-10 sm:mb-14`}
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <Person
            name="Lasindu"
            role="The Groom"
            parents={<>Son of<br className="hidden sm:block" /> Mr. &amp; Mrs. Liyanagama</>}
          />
        </motion.div>

        <motion.div
          className={cardClass}
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <Person
            name="Dayara"
            role="The Bride"
            parents={<>Daughter of<br className="hidden sm:block" /> Mr. &amp; Mrs. Dayarathna</>}
          />
        </motion.div>
      </div>
    </section>
  );
};
