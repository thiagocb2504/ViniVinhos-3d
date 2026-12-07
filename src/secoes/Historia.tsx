import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Revelar, itemCascata } from '../components/Revelar';
import { irPara } from '../lib/scroll';

export function Historia() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yFoto = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const yDetalhe = useTransform(scrollYProgress, [0, 1], ['30%', '-30%']);
  const anos = useTransform(scrollYProgress, [0.1, 0.5], [2000, 2018]);
  const anosTexto = useTransform(anos, v => Math.round(v).toString());

  return (
    <section className="secao historia" id="historia" ref={ref}>
      <div className="container historia-grade">
        <div className="historia-fotos">
          <div className="moldura">
            <motion.img style={{ y: yFoto, scale: 1.18 }} src="/img/brancoElecio.jpeg" alt="Branco e Lécio, idealizadores da Vini Vinhos" loading="lazy" />
          </div>
          <motion.div className="historia-ano" style={{ y: yDetalhe }} aria-hidden>
            <motion.span>{anosTexto}</motion.span>
            <small>do sonho à loja</small>
          </motion.div>
        </div>

        <Revelar cascata className="historia-texto">
          <motion.p variants={itemCascata} className="sobretitulo">
            Nossa história
          </motion.p>
          <motion.h2 variants={itemCascata}>Experiência, paixão e bons rótulos desde 2018.</motion.h2>
          <motion.p variants={itemCascata}>
            No início dos anos 2000 nasceu uma paixão pelo universo dos vinhos. Em 2018, Branco e Lécio transformaram essa trajetória na
            Vini Vinhos, reunindo experiências vividas no Brasil e em países tradicionais do vinho, como França, Portugal e Chile.
          </motion.p>
          <motion.p variants={itemCascata}>
            Desde então, a proposta continua simples: selecionar rótulos de qualidade, atender de forma próxima e ajudar cada cliente a
            encontrar uma boa escolha para o dia a dia, um presente ou uma ocasião especial.
          </motion.p>
          <motion.button variants={itemCascata} type="button" className="link-texto" onClick={() => irPara('#loja')}>
            Conheça nossa loja <span aria-hidden>→</span>
          </motion.button>
        </Revelar>
      </div>
    </section>
  );
}
