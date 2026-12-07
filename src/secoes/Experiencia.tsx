import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Revelar, itemCascata } from '../components/Revelar';

const ITENS = [
  'Rótulos para diferentes estilos e ocasiões.',
  'Atendimento direto pelo WhatsApp ou na loja.',
  'Opções nacionais, importadas e espumantes.'
];

export function Experiencia() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yGrande = useTransform(scrollYProgress, [0, 1], ['6%', '-6%']);
  const yPequena = useTransform(scrollYProgress, [0, 1], ['40%', '-40%']);
  const giro = useTransform(scrollYProgress, [0, 1], [-6, 4]);

  return (
    <section className="secao experiencia" ref={ref}>
      <div className="container experiencia-grade">
        <Revelar cascata className="experiencia-texto">
          <motion.p variants={itemCascata} className="sobretitulo">
            Mais que uma prateleira
          </motion.p>
          <motion.h2 variants={itemCascata}>Uma loja para olhar, conversar e escolher com calma.</motion.h2>
          <motion.p variants={itemCascata}>
            Você não precisa entender tudo de vinho para fazer uma boa escolha. Conte o que procura, a ocasião ou quanto pretende
            investir. A partir daí, a gente ajuda.
          </motion.p>
          <ol className="lista-numerada">
            {ITENS.map((item, i) => (
              <motion.li variants={itemCascata} key={item}>
                <strong>0{i + 1}</strong>
                <span>{item}</span>
              </motion.li>
            ))}
          </ol>
        </Revelar>

        <div className="experiencia-fotos" aria-hidden>
          <motion.img className="foto-grande" style={{ y: yGrande }} src="/img/balcaoMeio.jpeg" alt="" loading="lazy" />
          <motion.img className="foto-pequena" style={{ y: yPequena, rotate: giro }} src="/img/zoomVinho1.jpeg" alt="" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
