# Briefing: modelos ilustrativos da Deds

A Deds cria sites e sistemas para pequenos negócios. Estes modelos são **sites de exemplo** que o
dono de um negócio abre no celular (e dentro do portfólio da Deds, num iframe) para ver e testar o
que pode ter. Cada modelo vive na sua pasta deste repositório e é publicado na Vercel em
`/<pasta>/` (ex.: `deds-modelos.vercel.app/petshop/`).

## Regras para todos os modelos

1. **Site estático:** HTML, CSS e JavaScript puros, sem build e sem dependências de npm. Tudo
   dentro da própria pasta (`<pasta>/index.html`, `<pasta>/style.css`, `<pasta>/app.js`,
   `<pasta>/img/`). Use **caminhos relativos** (`img/x.jpg`, nunca `/img/x.jpg`), porque o site
   roda em uma subpasta.
2. **Idioma:** português do Brasil, texto simples e direto, como o dono do negócio falaria com o
   cliente. Nada de "solução inovadora", "experiência única", "eleve", "transforme" etc.
3. **Nome do negócio inventado:** não pode ser uma empresa real conhecida. Cidade: pode citar
   "Curitiba" ou um bairro de Curitiba (ex.: Batel, Cabral, Centro Cívico), sem número de rua.
4. **Celular primeiro:** tem que ficar ótimo em 360 a 430 px de largura, e bom em 768 e 1440.
   Nada pode passar da borda (sem rolagem lateral). Botões e campos com pelo menos 44 px de altura.
5. **WhatsApp:** o botão principal e a função interativa terminam abrindo
   `https://wa.me/5513996694454?text=<mensagem montada, com encodeURIComponent>`. Use exatamente
   esse número fictício (`5513996694454`), nunca um número real. Mostre um resumo do que foi
   escolhido antes de enviar.
6. **Fotos:** só fotos com licença livre (Unsplash, Pexels ou Wikimedia Commons), baixadas para
   `<pasta>/img/`, em `.jpg` ou `.webp`, até **250 KB** cada (redimensione para no máximo 1600 px de
   largura). Uma linha no rodapé com o crédito: "Fotos: Unsplash" (ou as fontes usadas). Nada de
   logotipos de marcas reais nas fotos. Se não conseguir baixar fotos, use formas e cores bem
   feitas, nunca imagens quebradas.
7. **Visual próprio:** cada modelo tem a própria paleta e as próprias fontes (Google Fonts, no
   máximo 2 famílias). Não use Inter, Roboto, Open Sans, Montserrat nem Poppins. Nada de roxo ou
   lavanda. Nada de emojis como ícones; ícones em SVG simples desenhados no código.
8. **Sem dados falsos de prova:** sem depoimentos inventados com nome de pessoa, sem "4,9 estrelas
   no Google", sem "+500 clientes". Preços podem ser inventados, mas plausíveis e quebrados
   (ex.: R$ 47,90), porque é um modelo.
9. **Selo de modelo:** no rodapé, uma linha pequena:
   "Site modelo criado pela Deds · deds.com.br" (o link pode apontar para `#`).
10. **Acessibilidade:** `lang="pt-BR"`, `alt` em todas as imagens, rótulos visíveis nos campos,
    contraste bom, foco visível no teclado.
11. **Leve:** a página inteira com menos de 2 MB. Sem frameworks pesados. Pode usar no máximo uma
    biblioteca pequena por CDN se for mesmo necessário (não é esperado).
12. **Não mexa em outras pastas** além da sua. Não faça commit nem push: só crie os arquivos.

## Estrutura esperada de cada página

- Cabeçalho simples com o nome do negócio e um botão de WhatsApp.
- Topo: o que é o negócio e onde fica, em uma frase, com uma foto forte.
- **A função interativa** do modelo (abaixo), que é o principal da página e deve aparecer logo
  no começo (no máximo a segunda seção).
- Serviços ou produtos, horários de funcionamento, como chegar (só o bairro, link do Google Maps
  com a busca pelo bairro em Curitiba), rodapé com crédito das fotos e selo da Deds.

## Ao terminar

Abra a página no navegador em 390 px e em 1440 px (ou confira o layout com cuidado), corrija o que
estiver quebrado e escreva, no fim da sua resposta: o nome do negócio, a paleta e as fontes, a
lista de fotos com a fonte de cada uma e qualquer coisa que ficou faltando.
