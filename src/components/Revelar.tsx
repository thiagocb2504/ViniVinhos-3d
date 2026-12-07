import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';

// Aparece subindo quando entra na tela. Em "cascata", os filhos entram um depois do outro.
export function Revelar({ atraso = 0, cascata = false, children, ...resto }: HTMLMotionProps<'div'> & { atraso?: number; cascata?: boolean }) {
  const reduzido = useReducedMotion();
  if (cascata) {
    return (
      <motion.div
        initial="fora"
        whileInView="dentro"
        viewport={{ once: true, margin: '-10% 0px' }}
        variants={{ fora: {}, dentro: { transition: { staggerChildren: reduzido ? 0 : 0.09, delayChildren: atraso } } }}
        {...resto}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={reduzido ? { opacity: 0 } : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: atraso }}
      {...resto}
    >
      {children}
    </motion.div>
  );
}

// Filho de um <Revelar cascata>.
export const itemCascata = {
  fora: { opacity: 0, y: 28 },
  dentro: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
};
