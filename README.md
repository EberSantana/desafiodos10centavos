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

## Ligar à planilha

Opcional e para uso pessoal: a planilha guarda **uma** cartela, e só quem tem a chave lê ou grava. Não use para guardar dados de outras pessoas.

1. A planilha precisa das abas **Resumo** (aumento por depósito em `B6`) e **Cartela** (linhas 2 a 355, com *Guardado* em `D` e *Data* em `E`).
2. Em https://script.google.com, cole [`apps-script/Codigo.gs`](apps-script/Codigo.gs) e troque `PLANILHA_ID` pelo ID da sua planilha.
3. Execute `criarChave`, autorize o acesso e copie a chave do registro de execução.
4. Em **Implantar → Nova implantação → App da Web**, escolha executar como *Eu* e acesso *Qualquer pessoa*.
5. No site, abra **Ligar à minha planilha do Google** e cole a URL `/exec` e a chave.

Trate a chave como senha e nunca a coloque neste repositório. Para trocá-la, execute `criarChave` de novo.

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

