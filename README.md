# NS Serralheiro 1.1

Aplicativo web PWA para serralheiros, em português brasileiro.

- Calculadora de grades: tubos, quadro, cortes, sobras por peça, lotes e orçamento.
- Compasso Digital: quantidade de furos e marcações na trena.
- Esquadro Digital: diagonal exata.
- Projetos salvos localmente, sem cadastro.

## Publicação

Hospedagem estática HTTPS; não requer servidor, dependências, banco de dados ou chave de API.
No GitHub Pages, publique o diretório raiz da branch main. O arquivo .nojekyll impede o processamento desnecessário.
No celular, abra pelo navegador e adicione à tela inicial. O uso offline depende de abrir o app online antes.
Os projetos salvos ficam no navegador e não são sincronizados entre domínios ou aparelhos.

## Testes

Execute `node test.cjs` para verificar os cálculos.
