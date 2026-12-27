# Site Eurocofema

Site estático da Eurocofema: 228 produtos da Campanha 2026, pesquisa e filtros, pedido de orçamento, packs, catálogos e contactos. Sem base de dados e sem dependências.

## Ver no computador

Abra `site/index.html` no navegador.

## Publicar no GitHub Pages

1. Crie um repositório vazio no GitHub, por exemplo `eurocofema-website`.
2. Nesta pasta, corra:

   ```bash
   git init -b main
   git add .
   git commit -m "Novo site Eurocofema"
   git remote add origin https://github.com/UTILIZADOR/eurocofema-website.git
   git push -u origin main
   ```

3. No repositório, abra **Settings > Pages** e em **Source** escolha **GitHub Actions**.
4. Em **Actions**, volte a correr "Publicar site" se a primeira execução falhou. A partir daí, cada `push` para `main` publica o site.

Para usar `www.eurocofema.pt`, preencha **Settings > Pages > Custom domain** e aponte o DNS para o GitHub. Descarregue antes os PDF que ainda estão no Wix (ver abaixo).

## Alterar conteúdos

| Ficheiro | O que tem |
| --- | --- |
| `data/site.json` | Morada, telefones, email, validade da campanha, serviço de formulários |
| `data/produtos.json` | Produtos: referências, título, área, tipo, marca, imagem, características, oferta |
| `data/categorias.json` | As 10 áreas e o produto que as ilustra |
| `data/packs.json` | Packs da campanha |
| `data/catalogos.json` | Lista de catálogos em PDF |
| `build.mjs` | Textos e estrutura das páginas |
| `site/assets/` | Imagens, estilos, tipos de letra e JavaScript |

Depois de alterar, corra `node build.mjs` (Node 18 ou superior) para voltar a gerar as páginas. No GitHub isto é automático. Não edite os `.html` em `site/`: são substituídos em cada geração.

### Produto novo

Junte a imagem a `site/assets/img/produtos/` e uma entrada a `data/produtos.json`. Copie um produto existente como modelo. `dim` é a largura e a altura da imagem em píxeis. `capacidade`, em toneladas, faz o elevador aparecer na ferramenta "Quanto precisa de elevar?".

## Formulários

Por omissão, os formulários abrem o programa de email do visitante com a mensagem escrita. Para receber os pedidos diretamente, crie um formulário num serviço como o Formspree e ponha o endereço em `formEndpoint`, em `data/site.json`. Acrescente esse serviço à página de privacidade, em `build.mjs`.

## A confirmar antes de publicar

- **Catálogos no Wix.** Os 17 PDF de `data/catalogos.json` continuam alojados no site atual. Descarregue-os para `site/assets/docs/` e troque os endereços antes de cancelar o Wix.
- **Correções ao catálogo impresso.**
  - ECFSE40-2ELS: bateria "5000Ah" passou a 5000 mAh (18 V e 90 Wh confirmam).
  - Chaves de impacto: "8.5RPM", "10.0RPM" e semelhantes passaram a 8.500 RPM, 10.000 RPM, etc.
- **Valores a rever**, mantidos como estão no catálogo:
  - ECF600P (elevador de motos): 1091 kg, o mesmo peso do ECFA255C.
  - ECFA465A e ECF480: ambos com 1556 kg.
  - 0702984 e 0702927: a largura em polegadas não corresponde aos milímetros.
  - 0203365I: 1200 mm aparece como 43".
- **Condições de venda e privacidade.** As condições são as do catálogo; o texto de privacidade é uma base. Peça revisão jurídica de ambos, sobretudo da garantia e do prazo de reclamação se vender a consumidores.

## Licenças

Tipo de letra Fira Sans, licença OFL (`site/assets/fonts/OFL.txt`). Logótipos e imagens de produto pertencem à Eurocofema e às marcas representadas.
