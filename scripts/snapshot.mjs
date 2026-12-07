// Salva uma cópia do catálogo público (/api/vinhos) para o site rodar sem internet.
import { writeFile } from 'node:fs/promises';

const resposta = await fetch('https://vinivinhos.com.br/api/vinhos');
if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
const vinhos = await resposta.json();
await writeFile(new URL('../src/data/vinhos-snapshot.json', import.meta.url), JSON.stringify(vinhos));
console.log(`${vinhos.length} vinhos salvos em src/data/vinhos-snapshot.json`);
