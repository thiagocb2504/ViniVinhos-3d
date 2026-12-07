import { Link } from 'react-router-dom';
import { IconeEmail, IconeInstagram, IconeTelefone } from './Icones';

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape-grade">
        <div>
          <img src="/img/logo.png" alt="" width={56} height={56} />
          <p className="rodape-marca">Vini Vinhos</p>
          <p className="suave">Vinhos e espumantes selecionados em Brasília, desde 2018.</p>
        </div>
        <div>
          <p className="rotulo">Loja</p>
          <p>CLN 102 Bloco A, Loja 70</p>
          <p>Asa Norte, Brasília — DF</p>
        </div>
        <div>
          <p className="rotulo">Contato</p>
          <a href="tel:+556132569275"><IconeTelefone /> (61) 3256-9275</a>
          <a href="mailto:vinivinhos2018@gmail.com"><IconeEmail /> vinivinhos2018@gmail.com</a>
          <a href="https://www.instagram.com/vini.vinhos/" target="_blank" rel="noopener"><IconeInstagram /> @vini.vinhos</a>
        </div>
        <div>
          <p className="rotulo">Navegue</p>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/catalogo?tipo=espumante">Espumantes</Link>
          <a href="https://vinivinhos.com.br/trocas.html" target="_blank" rel="noopener">Trocas e devoluções</a>
        </div>
      </div>
      <div className="container rodape-base">
        <p>Vini Vinhos Importadora e Exportadora de Bebidas Ltda · CNPJ 30.694.396/0001-85</p>
        <p>Venda proibida para menores de 18 anos. Beba com moderação.</p>
      </div>
    </footer>
  );
}
