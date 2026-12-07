import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Revelar, itemCascata } from '../components/Revelar';
import { IconeEmail, IconeInstagram, IconeMapa, IconeTelefone, IconeWhatsApp } from '../components/Icones';
import { HORARIOS, situacaoAgora } from '../lib/horario';
import { linkWhatsApp } from '../lib/vinhos';

export function Loja() {
  const [agora, setAgora] = useState(() => situacaoAgora());
  useEffect(() => {
    const id = setInterval(() => setAgora(situacaoAgora()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="secao loja" id="loja">
      <div className="container loja-grade">
        <Revelar cascata className="loja-texto">
          <motion.p variants={itemCascata} className="sobretitulo">
            Visite a loja
          </motion.p>
          <motion.h2 variants={itemCascata}>Vini Vinhos — Asa Norte.</motion.h2>
          <motion.p variants={itemCascata} className="endereco">
            CLN 102 Bloco A, Loja 70
            <br />
            Asa Norte, Brasília — DF
          </motion.p>

          <motion.div variants={itemCascata} className="horario">
            <p className={`situacao ${agora.aberto ? 'aberta' : 'fechada'}`} role="status">
              <i aria-hidden /> {agora.aberto ? 'Aberto agora' : 'Fechado agora'}
            </p>
            <dl>
              {HORARIOS.map(h => (
                <div key={h.rotulo} className={(h.dias as readonly number[]).includes(agora.dia) ? 'hoje' : ''}>
                  <dt>{h.rotulo}</dt>
                  <dd>{h.abre === null ? 'Fechado' : `${h.abre}h às ${h.fecha}h`}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div variants={itemCascata} className="contatos">
            <a href="tel:+556132569275"><IconeTelefone /> (61) 3256-9275</a>
            <a href="mailto:vinivinhos2018@gmail.com"><IconeEmail /> vinivinhos2018@gmail.com</a>
            <a href="https://www.instagram.com/vini.vinhos/" target="_blank" rel="noopener"><IconeInstagram /> @vini.vinhos</a>
          </motion.div>

          <motion.a variants={itemCascata} className="nota-google" href="https://www.google.com/maps?cid=18336502694041331740" target="_blank" rel="noopener">
            <strong>4,7</strong> de 5 no Google · Ver as avaliações →
          </motion.a>

          <motion.div variants={itemCascata} className="botoes">
            <a className="botao botao-ouro" href={linkWhatsApp()} target="_blank" rel="noopener">
              <IconeWhatsApp /> Falar no WhatsApp
            </a>
            <a className="botao botao-linha" href="https://www.google.com/maps?cid=18336502694041331740" target="_blank" rel="noopener">
              <IconeMapa /> Como chegar
            </a>
          </motion.div>
        </Revelar>

        <Revelar className="loja-foto" atraso={0.15}>
          <img src="/img/visaoAmplaEntrada.jpeg" alt="Interior da loja Vini Vinhos, com prateleiras de vinhos" loading="lazy" />
          <span>CLN 102 · Asa Norte</span>
        </Revelar>
      </div>
    </section>
  );
}
