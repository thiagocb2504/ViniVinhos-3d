import { motion } from 'motion/react';
import { linkWhatsApp } from '../lib/vinhos';
import { IconeWhatsApp } from './Icones';

export function BotaoWhatsApp() {
  return (
    <motion.a
      className="whats-flutuante"
      href={linkWhatsApp()}
      target="_blank"
      rel="noopener"
      aria-label="Falar com a loja no WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 2.2, type: 'spring', stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
    >
      <IconeWhatsApp />
    </motion.a>
  );
}
