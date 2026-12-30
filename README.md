# Portfólio de Luis Henrique Marques

Página única que apresenta o meu trabalho: os sistemas pelos quais respondo, como eu trabalho, o fluxo de deploy, os containers, a organização no GitHub, a trajetória e os certificados.

Publicado em https://portfolio-gamma-eight-31.vercel.app

## Como é feito

Site estático, sem framework e sem etapa de build na Vercel.

- `public/`: o que vai ao ar. `index.html`, `style.css`, `app.js` (página, rotas por sistema e terminal), `office.js` (sala em 3D da abertura), `port.js` (pátio de containers em 3D), `three.min.js` e `img/`.
- `src/data.cjs`: textos dos sistemas e lista de certificados.
- `src/build.cjs`: gera `public/index.html` a partir de `src/data.cjs`.
- `vercel.json`: serve a pasta `public/` e redireciona os endereços do site antigo.

## Como alterar

```bash
node src/build.cjs                           # depois de mexer em src/
python3 -m http.server 8000 --directory public   # abrir http://localhost:8000
```

As telas dos sistemas usam dados fictícios.
