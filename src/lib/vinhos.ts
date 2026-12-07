/* =========================================================
   CATÁLOGO
   Mesmas regras do site atual (js/regras-vinho.js e js/script.js):
   só aparece o vinho com Nome, Foto, Preço, Tipo, Uva, Safra,
   País e Região válidos; promoção só vale marcada, menor que o
   preço normal e dentro da data; Estoque "0" = esgotado.
========================================================= */

export type Linha = Record<string, string | undefined>;

export type TipoId = 'tinto' | 'branco' | 'espumante' | 'rose' | 'verde' | 'sobremesa' | 'fortificado';

export interface Vinho {
  id: string;
  slug: string;
  nome: string;
  imagem: string;
  tipo: string;
  tipoId: TipoId | null;
  uva: string;
  safra: string;
  pais: string;
  regiao: string;
  origem: string;
  volume: string;
  teor: string;
  descricao: string;
  cliques: number;
  esgotado: boolean;
  preco: number;
  promocao: { ativa: boolean; valor: number; ate: Date | null; desconto: number };
}

export const WHATSAPP = '5561981090715';
export const SITE_URL = 'https://vinivinhos.com.br';

export const TIPOS: { id: TipoId; rotulo: string; plural: string; frase: string; cor: string }[] = [
  { id: 'tinto', rotulo: 'Tinto', plural: 'Tintos', frase: 'Dos leves aos encorpados', cor: '#7a1f33' },
  { id: 'branco', rotulo: 'Branco', plural: 'Brancos', frase: 'Frescos e aromáticos', cor: '#d8c27a' },
  { id: 'espumante', rotulo: 'Espumante', plural: 'Espumantes', frase: 'Para brindar e celebrar', cor: '#e6d6a8' },
  { id: 'rose', rotulo: 'Rosé', plural: 'Rosés', frase: 'Leves, para dias quentes', cor: '#e59a9a' },
  { id: 'verde', rotulo: 'Verde', plural: 'Verdes', frase: 'Frescos e levemente frisantes', cor: '#a9c47f' }
];

const VAZIOS = new Set(['', '-', '–', '—', '?', '.', 'n/a', 'na', 'null', 'undefined']);
const TIPO_IDS: TipoId[] = ['tinto', 'branco', 'rose', 'espumante', 'verde', 'sobremesa', 'fortificado'];
const SIM = new Set(['sim', 's', 'yes', 'y', 'true', '1', 'x', 'on']);

export const normalizar = (valor: unknown) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

// Aceita variações no nome da coluna: "Preço", "preco", "PREÇO"...
function campo(linha: Linha, ...nomes: string[]) {
  const chaves = Object.keys(linha);
  for (const nome of nomes) {
    const chave = chaves.find(k => normalizar(k) === normalizar(nome));
    const texto = chave ? String(linha[chave] ?? '').trim() : '';
    if (texto) return texto;
  }
  return '';
}

const preenchido = (texto: string) => !VAZIOS.has(normalizar(texto));

// "89,90", "R$ 1.250,00", "1250", "89.9" → número.
export function numeroDoPreco(texto: string) {
  let numero = String(texto ?? '').replace(/r\$/i, '').replace(/\s/g, '');
  if (!/^[\d.,]+$/.test(numero)) return NaN;
  if (numero.includes(',')) numero = numero.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(numero)) numero = numero.replace(/\./g, '');
  return /^\d+(\.\d+)?$/.test(numero) ? Number(numero) : NaN;
}

function safraValida(texto: string) {
  const safra = normalizar(texto).replace(/\./g, '');
  if (safra === 'nv') return true;
  if (!/^\d{4}$/.test(safra)) return false;
  const ano = Number(safra);
  return ano >= 1900 && ano <= new Date().getFullYear() + 1;
}

const tipoDe = (texto: string): TipoId | null => TIPO_IDS.find(t => normalizar(texto).includes(t)) ?? null;
const fotoValida = (texto: string) => /^(https:\/\/\S|\.?\/?img\/\S)/i.test(texto);

function fimDoDia(texto: string) {
  const limpo = String(texto ?? '').trim().replace(/^'/, '');
  let m = limpo.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let ano: string, mes: string, dia: string;
  if (m) [, ano, mes, dia] = m;
  else if ((m = limpo.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) [, dia, mes, ano] = m;
  else return null;
  const data = new Date(Number(ano), Number(mes) - 1, Number(dia), 23, 59, 59, 999);
  return data.getDate() === Number(dia) && data.getMonth() === Number(mes) - 1 ? data : null;
}

function slugDe(id: string, nome: string) {
  const palavras = normalizar(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');
  return [id, palavras].filter(Boolean).join('-');
}

function formatarTeor(valor: string) {
  const limpo = valor.replace(/\s*%$/, '').replace('.', ',');
  return limpo ? `${limpo}%` : '';
}

// Linha da planilha → vinho pronto para a tela. null = incompleto (não aparece).
export function montarVinho(linha: Linha): Vinho | null {
  const nome = campo(linha, 'Nome');
  const imagem = campo(linha, 'Imagem');
  const precoTexto = campo(linha, 'Preço', 'Preco');
  const tipo = campo(linha, 'Tipo');
  const uva = campo(linha, 'Uva');
  const safra = campo(linha, 'Safra');
  const pais = campo(linha, 'País', 'Pais');
  const regiao = campo(linha, 'Região', 'Regiao');
  const preco = numeroDoPreco(precoTexto);

  const completo =
    preenchido(nome) && fotoValida(imagem) && Number.isFinite(preco) && preco > 0 &&
    tipoDe(tipo) && preenchido(uva) && safraValida(safra) && preenchido(pais) && preenchido(regiao);
  if (!completo) return null;

  const promocional = numeroDoPreco(campo(linha, 'Preço promocional', 'Preco promocional'));
  const marcada = SIM.has(normalizar(campo(linha, 'Promoção', 'Promocao')));
  const ate = fimDoDia(campo(linha, 'Promoção até', 'Promocao ate'));
  const vencida = Boolean(marcada && ate && new Date() > ate);
  const ativa = marcada && !vencida && Number.isFinite(promocional) && promocional > 0 && promocional < preco;

  const id = campo(linha, 'ID', 'Id');

  return {
    id,
    slug: slugDe(id, nome),
    nome,
    // Fotos do próprio site começam com "img/": rodando local, ficam em public/img.
    imagem: imagem.startsWith('http') ? imagem : `/${imagem.replace(/^\.?\//, '')}`,
    tipo,
    tipoId: tipoDe(tipo),
    uva,
    safra,
    pais,
    regiao,
    origem: [pais, regiao].filter(Boolean).join(' · '),
    volume: campo(linha, 'Volume'),
    teor: formatarTeor(campo(linha, 'Teor alcoólico', 'Teor alcoolico')),
    descricao: campo(linha, 'Descrição', 'Descricao'),
    cliques: Number(campo(linha, 'Cliques')) || 0,
    esgotado: campo(linha, 'Estoque') === '0',
    preco,
    promocao: {
      ativa,
      valor: ativa ? promocional : NaN,
      ate: ativa ? ate : null,
      desconto: ativa ? Math.round((1 - promocional / preco) * 100) : 0
    }
  };
}

const comTempo = (url: string, ms: number) => {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), ms);
  return fetch(url, { signal: controle.signal })
    .then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .finally(() => clearTimeout(timer));
};

let pedido: Promise<{ vinhos: Vinho[]; origem: 'ao-vivo' | 'copia' }> | null = null;

// Plano A: /api/vinhos (o Vite repassa para vinivinhos.com.br). Plano B: cópia salva.
export function carregarVinhos() {
  pedido ??= comTempo('/api/vinhos', 8000)
    .then((dados: unknown) => {
      if (!Array.isArray(dados)) throw new Error('Resposta inesperada');
      return { linhas: dados as Linha[], origem: 'ao-vivo' as const };
    })
    .catch(erro => {
      console.warn('Catálogo ao vivo indisponível; usando a cópia salva.', erro);
      return import('../data/vinhos-snapshot.json').then(m => ({ linhas: m.default as Linha[], origem: 'copia' as const }));
    })
    .then(({ linhas, origem }) => ({
      vinhos: linhas.map(montarVinho).filter((v): v is Vinho => v !== null),
      origem
    }));
  return pedido;
}

export const precoAtual = (v: Vinho) => (v.promocao.ativa ? v.promocao.valor : v.preco);

export const dinheiro = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const dataCurta = (d: Date) =>
  d.toLocaleDateString('pt-BR', d.getFullYear() === new Date().getFullYear() ? { day: '2-digit', month: '2-digit' } : undefined);

export const linkCompartilhar = (v: Vinho) => `${SITE_URL}/catalogo?vinho=${encodeURIComponent(v.slug)}`;

// Mensagem pronta do WhatsApp, igual à do site atual.
export function linkWhatsApp(v?: Vinho) {
  if (!v) return `https://wa.me/${WHATSAPP}`;
  const texto = v.esgotado
    ? `Olá! Vi que o vinho ${v.nome} está esgotado no site. Vai chegar de novo ou vocês têm algum parecido?\n${linkCompartilhar(v)}`
    : `Olá! Tenho interesse no vinho ${v.nome} - ${dinheiro(precoAtual(v))}${v.promocao.ativa ? ' (preço promocional)' : ''}. Poderia me informar a disponibilidade?\n${linkCompartilhar(v)}`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

// Destaques: os mais pedidos primeiro, depois sorteados (só fotos locais, que viram textura 3D).
export function destaques(vinhos: Vinho[], quantos = 12) {
  const disponiveis = vinhos.filter(v => !v.esgotado && v.imagem.startsWith('/img/'));
  const clicados = disponiveis.filter(v => v.cliques > 0).sort((a, b) => b.cliques - a.cliques);
  const resto = disponiveis.filter(v => v.cliques === 0);
  for (let i = resto.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [resto[i], resto[j]] = [resto[j], resto[i]];
  }
  // Mistura de tipos: no máximo metade de tintos, para o carrossel não ficar monótono.
  const lista = [...clicados];
  for (const v of resto) {
    if (lista.length >= quantos) break;
    const tintos = lista.filter(x => x.tipoId === 'tinto').length;
    if (v.tipoId === 'tinto' && tintos >= quantos / 2) continue;
    lista.push(v);
  }
  return lista.slice(0, quantos);
}
