import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useVinhos } from '../lib/useVinhos';
import { dataCurta, dinheiro, linkWhatsApp, normalizar, precoAtual, TIPOS, type Vinho } from '../lib/vinhos';
import { IconeBusca, IconeFechar, IconeWhatsApp } from '../components/Icones';
import { lenis } from '../lib/scroll';

const FAIXAS = [
  { id: '', rotulo: 'Qualquer preço', min: 0, max: Infinity },
  { id: 'ate100', rotulo: 'Até R$ 100', min: 0, max: 100 },
  { id: '100-200', rotulo: 'R$ 100 a 200', min: 100, max: 200 },
  { id: '200-400', rotulo: 'R$ 200 a 400', min: 200, max: 400 },
  { id: '400+', rotulo: 'Acima de R$ 400', min: 400, max: Infinity }
];

const ORDENS = [
  { id: 'destaque', rotulo: 'Em destaque' },
  { id: 'menor', rotulo: 'Menor preço' },
  { id: 'maior', rotulo: 'Maior preço' },
  { id: 'nome', rotulo: 'Nome (A–Z)' }
];

const POR_PAGINA = 24;

function Preco({ vinho, grande = false }: { vinho: Vinho; grande?: boolean }) {
  if (!vinho.promocao.ativa) return <strong className={`preco ${grande ? 'grande' : ''}`}>{dinheiro(vinho.preco)}</strong>;
  return (
    <div className={`preco promo ${grande ? 'grande' : ''}`}>
      <strong>
        <span className="sr-only">Preço promocional: </span>
        {dinheiro(vinho.promocao.valor)}
      </strong>
      <s>
        <span className="sr-only">Preço normal: </span>
        {dinheiro(vinho.preco)}
      </s>
      {vinho.promocao.ate && <small>Até {dataCurta(vinho.promocao.ate)}</small>}
    </div>
  );
}

function Selo({ vinho }: { vinho: Vinho }) {
  if (vinho.esgotado) return <span className="selo esgotado">Esgotado</span>;
  if (vinho.promocao.ativa) return <span className="selo promo">−{vinho.promocao.desconto}%</span>;
  return null;
}

// Card com inclinação 3D que segue o mouse e um brilho que acompanha.
function Cartao({ vinho, aoAbrir }: { vinho: Vinho; aoAbrir: () => void }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 200, damping: 20 });
  const brilhoX = useTransform(mx, v => `${v * 100}%`);
  const brilhoY = useTransform(my, v => `${v * 100}%`);
  const tipo = TIPOS.find(t => t.id === vinho.tipoId);

  return (
    <motion.article
      layout
      className={`cartao ${vinho.esgotado ? 'is-esgotado' : ''}`}
      style={{ rotateX: rx, rotateY: ry, '--cor-tipo': tipo?.cor ?? '#c69a57', '--bx': brilhoX, '--by': brilhoY } as never}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={e => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
    >
      <button type="button" className="cartao-foto" onClick={aoAbrir} aria-label={`Ver detalhes de ${vinho.nome}`}>
        <span className="cartao-halo" aria-hidden />
        <img src={vinho.imagem} alt="" loading="lazy" decoding="async" />
        <Selo vinho={vinho} />
      </button>
      <div className="cartao-corpo">
        <p className="cartao-tipo">
          <i aria-hidden /> {vinho.tipo} · {vinho.pais}
        </p>
        <h3>
          <button type="button" onClick={aoAbrir}>
            {vinho.nome}
          </button>
        </h3>
        <p className="cartao-uva">
          {vinho.uva} · {vinho.safra}
        </p>
        <div className="cartao-rodape">
          <Preco vinho={vinho} />
          <a
            className={`botao botao-pequeno ${vinho.esgotado ? 'botao-linha' : 'botao-ouro'}`}
            href={linkWhatsApp(vinho)}
            target="_blank"
            rel="noopener"
            aria-label={`${vinho.esgotado ? 'Consultar' : 'Pedir'} ${vinho.nome} no WhatsApp`}
          >
            <IconeWhatsApp /> {vinho.esgotado ? 'Consultar' : 'Pedir'}
          </a>
        </div>
      </div>
    </motion.article>
  );
}

function Ficha({ vinho, aoFechar }: { vinho: Vinho; aoFechar: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const ry = useSpring(useTransform(mx, [-1, 1], [-18, 18]), { stiffness: 120, damping: 16 });
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 16 });
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', tecla);
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      lenis?.start();
      document.body.style.overflow = '';
    };
  }, [aoFechar]);

  const detalhes = [
    ['Tipo', vinho.tipo],
    ['Uva', vinho.uva],
    ['Safra', vinho.safra],
    ['Origem', vinho.origem],
    ['Volume', vinho.volume],
    ['Teor alcoólico', vinho.teor]
  ].filter(([, v]) => v);

  return (
    <motion.div className="ficha-fundo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={aoFechar}>
      <motion.div
        className="ficha"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ficha-titulo"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.97 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <button type="button" className="ficha-fechar" onClick={aoFechar} aria-label="Fechar" autoFocus>
          <IconeFechar />
        </button>
        <div
          className="ficha-foto"
          onPointerMove={e => {
            const r = e.currentTarget.getBoundingClientRect();
            mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
            my.set(((e.clientY - r.top) / r.height) * 2 - 1);
          }}
          onPointerLeave={() => {
            mx.set(0);
            my.set(0);
          }}
        >
          <motion.img src={vinho.imagem} alt={vinho.nome} style={{ rotateX: rx, rotateY: ry }} />
          <span className="ficha-sombra" aria-hidden />
        </div>
        <div className="ficha-texto">
          <Selo vinho={vinho} />
          <p className="sobretitulo">{vinho.tipo}</p>
          <h2 id="ficha-titulo">{vinho.nome}</h2>
          {vinho.descricao && <p className="ficha-descricao">{vinho.descricao}</p>}
          <dl className="ficha-detalhes">
            {detalhes.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="ficha-compra">
            <Preco vinho={vinho} grande />
            <a className={`botao ${vinho.esgotado ? 'botao-linha' : 'botao-ouro'}`} href={linkWhatsApp(vinho)} target="_blank" rel="noopener">
              <IconeWhatsApp /> {vinho.esgotado ? 'Consultar disponibilidade' : 'Pedir pelo WhatsApp'}
            </a>
          </div>
          <button
            type="button"
            className="link-texto"
            onClick={() => {
              navigator.clipboard?.writeText(`https://vinivinhos.com.br/catalogo?vinho=${vinho.slug}`).then(() => {
                setCopiado(true);
                setTimeout(() => setCopiado(false), 1800);
              });
            }}
          >
            {copiado ? 'Link copiado ✓' : 'Copiar link deste vinho'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Catalogo() {
  const { vinhos, carregando, origem } = useVinhos();
  const [params, setParams] = useSearchParams();
  const tipo = params.get('tipo') ?? '';
  const slug = params.get('vinho');
  const [busca, setBusca] = useState('');
  const [pais, setPais] = useState('');
  const [faixa, setFaixa] = useState('');
  const [ordem, setOrdem] = useState('destaque');
  const [limite, setLimite] = useState(POR_PAGINA);
  const fim = useRef<HTMLDivElement>(null);

  const mudarParam = (chave: string, valor: string | null) => {
    const novo = new URLSearchParams(params);
    if (valor) novo.set(chave, valor);
    else novo.delete(chave);
    setParams(novo, { replace: chave === 'vinho' ? false : true });
  };

  const paises = useMemo(() => {
    const contagem = new Map<string, number>();
    vinhos.forEach(v => contagem.set(v.pais, (contagem.get(v.pais) ?? 0) + 1));
    return [...contagem].sort((a, b) => b[1] - a[1]);
  }, [vinhos]);

  const contagemTipo = useMemo(() => {
    const c: Record<string, number> = {};
    vinhos.forEach(v => v.tipoId && (c[v.tipoId] = (c[v.tipoId] ?? 0) + 1));
    return c;
  }, [vinhos]);

  const filtrados = useMemo(() => {
    const termo = normalizar(busca);
    const f = FAIXAS.find(x => x.id === faixa) ?? FAIXAS[0];
    const lista = vinhos.filter(v => {
      if (tipo && v.tipoId !== tipo) return false;
      if (pais && v.pais !== pais) return false;
      const p = precoAtual(v);
      if (p < f.min || p >= f.max) return false;
      if (termo && !normalizar(`${v.nome} ${v.uva} ${v.pais} ${v.regiao} ${v.tipo}`).includes(termo)) return false;
      return true;
    });
    const porNome = (a: Vinho, b: Vinho) => a.nome.localeCompare(b.nome, 'pt-BR');
    const ordenar: Record<string, (a: Vinho, b: Vinho) => number> = {
      destaque: (a, b) => Number(a.esgotado) - Number(b.esgotado) || Number(b.promocao.ativa) - Number(a.promocao.ativa) || b.cliques - a.cliques || porNome(a, b),
      menor: (a, b) => precoAtual(a) - precoAtual(b),
      maior: (a, b) => precoAtual(b) - precoAtual(a),
      nome: porNome
    };
    return lista.sort(ordenar[ordem]);
  }, [vinhos, tipo, pais, faixa, busca, ordem]);

  useEffect(() => setLimite(POR_PAGINA), [tipo, pais, faixa, busca, ordem]);

  // Rolagem infinita: carrega mais quando o fim da lista aparece.
  useEffect(() => {
    const el = fim.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setLimite(l => l + POR_PAGINA), { rootMargin: '600px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [filtrados.length]);

  const aberto = slug ? vinhos.find(v => v.slug === slug || v.id === slug.split('-')[0]) : undefined;
  const tipoAtual = TIPOS.find(t => t.id === tipo);

  return (
    <main className="catalogo">
      <section className="catalogo-topo">
        <div className="container">
          <motion.p className="sobretitulo" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Catálogo Vini Vinhos
          </motion.p>
          <motion.h1 key={tipo} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
            {tipoAtual ? tipoAtual.plural : 'Todos os rótulos'}
            <em>{tipoAtual ? ` — ${tipoAtual.frase.toLowerCase()}.` : ', da prateleira para a sua mesa.'}</em>
          </motion.h1>
          {origem === 'copia' && <p className="aviso-copia">Sem conexão com o catálogo ao vivo: mostrando a cópia salva.</p>}
        </div>
      </section>

      <div className="filtros-barra">
        <div className="container filtros">
          <div className="chips" role="group" aria-label="Filtrar por tipo">
            <button type="button" className={!tipo ? 'ativo' : ''} onClick={() => mudarParam('tipo', null)}>
              Todos <small>{vinhos.length}</small>
            </button>
            {TIPOS.filter(t => contagemTipo[t.id]).map(t => (
              <button key={t.id} type="button" className={tipo === t.id ? 'ativo' : ''} onClick={() => mudarParam('tipo', t.id)}>
                <i style={{ background: t.cor }} aria-hidden /> {t.plural} <small>{contagemTipo[t.id]}</small>
              </button>
            ))}
          </div>
          <div className="filtros-campos">
            <label className="busca">
              <IconeBusca />
              <span className="sr-only">Buscar</span>
              <input type="search" placeholder="Buscar vinho, uva, país…" value={busca} onChange={e => setBusca(e.target.value)} />
            </label>
            <label>
              <span className="sr-only">País</span>
              <select value={pais} onChange={e => setPais(e.target.value)}>
                <option value="">Todos os países</option>
                {paises.map(([p, n]) => (
                  <option key={p} value={p}>
                    {p} ({n})
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Preço</span>
              <select value={faixa} onChange={e => setFaixa(e.target.value)}>
                {FAIXAS.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Ordenar</span>
              <select value={ordem} onChange={e => setOrdem(e.target.value)}>
                {ORDENS.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.rotulo}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <section className="container catalogo-lista">
        <p className="contagem" aria-live="polite">
          {carregando ? 'Carregando rótulos…' : `${filtrados.length} ${filtrados.length === 1 ? 'rótulo' : 'rótulos'}`}
        </p>

        {carregando ? (
          <div className="grade">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="cartao esqueleto" aria-hidden />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div className="vazio">
            <p>Nenhum vinho com esses filtros.</p>
            <button
              type="button"
              className="botao botao-linha"
              onClick={() => {
                setBusca('');
                setPais('');
                setFaixa('');
                mudarParam('tipo', null);
              }}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <motion.div className="grade" layout>
            <AnimatePresence mode="popLayout">
              {filtrados.slice(0, limite).map(v => (
                <Cartao key={v.id} vinho={v} aoAbrir={() => mudarParam('vinho', v.slug)} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        <div ref={fim} />
      </section>

      <AnimatePresence>{aberto && <Ficha vinho={aberto} aoFechar={() => mudarParam('vinho', null)} />}</AnimatePresence>
    </main>
  );
}
