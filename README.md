# Desafio dos 10 Centavos

Cartela interativa para juntar **R$ 25.027,80** em 354 depósitos, começando com 10 centavos.

**Acesse:** https://ebersantana.github.io/desafiodos10centavos/

## O que tem

- **Cartela com 354 quadradinhos**, em 6 folhas, nas cores das cédulas do real. Guardou, pintou, em qualquer ordem.
- **Sugestão do dia:** informe quanto pode guardar e veja quais quadradinhos pintar.
- **Ritmo mês a mês:** compare depósitos do menor para o maior, do maior para o menor ou alternados.
- **Quatro metas:** R$ 3.159,45, R$ 6.283,50, R$ 12.531,60 e R$ 25.027,80. Cada uma guarda o próprio progresso.
- **A conta explicada:** a progressão aritmética por trás do total, útil em sala de aula.
- **App instalável (PWA)**, com uso sem internet depois da primeira visita e tema claro e escuro.

## Seus dados

O progresso fica só no navegador do aparelho. Use **Copiar código de backup** para guardar uma cópia ou levar a cartela para outro aparelho.

## Versão particular, ligada à planilha

O site público não envia dados a lugar nenhum. Quem quiser salvar em uma planilha própria pode publicar a mesma cartela no Apps Script, com acesso só para si:

1. A planilha precisa das abas **Resumo** (aumento por depósito em `B6`) e **Cartela** (linhas 2 a 355, com *Guardado* em `D` e *Data* em `E`).
2. Em https://script.google.com, cole [`apps-script/Codigo.gs`](apps-script/Codigo.gs), troque `PLANILHA_ID` e crie o arquivo HTML `Index` com o conteúdo de [`apps-script/Index.html`](apps-script/Index.html).
3. Em **Implantar → Nova implantação → App da Web**, escolha executar como *Eu* e acesso *Somente eu*.

Depois de mudar o `index.html`, rode `python3 apps-script/gerar.py`.

## Como publicar

Em **Settings → Pages**, escolha *Deploy from a branch*, `main` e `/ (root)`.

## Testes

```
pip install playwright && playwright install chromium
python3 tests/test_site.py
node tests/test_script.js
```

## Créditos

Ideia original do desafio: [@controlizze.app](https://www.instagram.com/reel/DhdF4bDv2hl/). Projeto independente, sem vínculo com o perfil.

Site por Prof. Eber Santana, [@prof.ebersantana](https://www.instagram.com/prof.ebersantana/). O site só registra o que é marcado: não movimenta dinheiro nem oferece recomendação de investimento.
