# Auditoria de movimento da RA — 28/11/2026

**Motivo.** Numa demonstração, os corações chegaram parados à mesa no iPhone.

## O que foi encontrado
1. **Causa principal (Coração).** O botão principal de RA só mandava o ciclo batendo se a peça estivesse batendo
   naquele momento (tinha de tocar em "Iniciar" antes). Ao abrir a página ela está parada, então o botão mandava
   um **instante congelado**. Agora o padrão é o ciclo em movimento (Vistas Externa e Interna); o alternador
   "Na mesa: Batendo (ciclo) | Instante parado" deixa a foto parada como escolha explícita. O tórax continua
   anatômico e estático, como já era a decisão.
2. **Mesma armadilha nas outras experiências** (Pleura, Retorno venoso, Starling, Osso vivo, Músculo, Junção
   neuromuscular): o movimento estava numa caixa recolhida "Ciclo em movimento", e o botão principal manda uma
   foto parada. A caixa agora abre sozinha e já deixa o arquivo do iPhone conferido e pronto.
3. **Arquivos publicados.** Os 33 USDZ (iPhone) e os 27 GLB (Android/prévia) têm movimento gravado, e o site no ar
   serve exatamente os mesmos bytes do repositório (conferido por tamanho).

## Como o movimento chega a cada aparelho
| Experiência | iPhone (USDZ) | Android / prévia (GLB) |
|---|---|---|
| Coração, Retorno venoso, Pleura, Osso vivo 4–5, Starling, Músculo 1 e 4 | esqueleto (até 64 articulações por peça) | morph targets |
| Célula viva, Película, Travessias, Junção neuromuscular, Osso vivo 1–3, Músculo 2, 3 e 5 | transformações | transformações |
| Bíceps braquial | esqueleto + transformações | morph + transformações |
| Potencial de membrana | USDZ montado na hora, com o botão "Disparar" | GLB animado |

## Trava contra regressão
`ra/scripts/auditar-movimento.py` (roda na esteira "Testes de realidade aumentada") falha se algum USDZ não tiver
movimento, se algum GLB não tiver animação ou se uma peça passar de 64 articulações.

## Limites declarados
- **Não testado em iPhone físico.** O que foi verificado aqui: arquivos, estrutura do USD e comportamento das
  páginas simulando o Safari do iPhone. Se o Quick Look tocar o esqueleto do coração com atraso ou parado, o
  caminho de reserva é trocar o batimento por transformações por câmara.
- Potencial de membrana e o modo "câmera sem Google" (8th Wall) não foram reexaminados nesta rodada.

## Antes de demonstrar (2 minutos, no iPhone, com internet)
1. Abra a página, espere "Pronto para abrir no iPhone" e toque no botão do ciclo. Toque em "AR" no alto.
2. Coloque na mesa e **espere 2 a 3 segundos**: o movimento começa depois de colocado.
3. Se não mexer, feche a RA e abra de novo uma vez (o primeiro carregamento do arquivo pode atrasar).
