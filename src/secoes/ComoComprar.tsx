import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Link } from 'react-router-dom';
import { Revelar } from '../components/Revelar';
import { IconeCaminhao, IconeCartao, IconeLoja } from '../components/Icones';

const PASSOS = [
  { t: 'Escolha', d: 'Veja os rótulos no catálogo ou peça uma indicação para a ocasião.' },
  { t: 'Peça pelo WhatsApp', d: 'Mande o vinho escolhido. A loja confirma o estoque e o valor total.' },
  { t: 'Pague', d: 'Pix, cartão de débito, cartão de crédito ou dinheiro.' },
  { t: 'Receba ou retire', d: 'Entregamos em Brasília e no DF. Se preferir, retire na loja, na 102 Norte.' }
];

export function ComoComprar() {
  const lista = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: lista, offset: ['start 85%', 'end 55%'] });
  const linha = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="secao comprar" id="como-comprar">
      <div className="container">
        <Revelar className="cabeca-secao">
          <div>
            <p className="sobretitulo">Como comprar</p>
            <h2>Do catálogo para a sua mesa.</h2>
          </div>
          <Link className="link-texto" to="/catalogo">
            Ver o catálogo <span aria-hidden>→</span>
          </Link>
        </Revelar>

        <div className="passos-caixa">
          <motion.span className="passos-linha" style={{ scaleX: linha }} aria-hidden />
          <ol className="passos" ref={lista}>
          {PASSOS.map((p, i) => (
            <motion.li
              key={p.t}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            >
              <span className="passo-num">{i + 1}</span>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </motion.li>
          ))}
          </ol>
        </div>

        <Revelar className="comprar-info">
          <ul>
            <li><IconeCartao /> Pix, cartão de débito, cartão de crédito ou dinheiro.</li>
            <li><IconeCaminhao /> Entrega em Brasília e no DF. Taxa e prazo informados no WhatsApp, conforme o endereço.</li>
            <li><IconeLoja /> Retirada na loja: segunda a sexta, 10h às 19h; sábado, 10h às 18h.</li>
          </ul>
          <div className="comprar-nota">
            <p>Preços válidos para pedidos feitos pelo site e sujeitos à disponibilidade em estoque. Promoções valem até a data informada no vinho ou enquanto durar o estoque.</p>
            <p>Venda somente para maiores de 18 anos: na entrega ou na retirada, podemos pedir um documento com foto.</p>
          </div>
        </Revelar>
      </div>
    </section>
  );
}
