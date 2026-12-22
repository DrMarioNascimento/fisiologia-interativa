# Auditoria didática dos simuladores de fisiologia

22 de dezembro de 2026 • Educação Física e Fisioterapia

Esta bateria cobre as 38 entradas complementares aos oito módulos do perfil cardiorrespiratório. As versões profissionais, de usuário e do aplicativo Respirar usam o mesmo cálculo respiratório. Ciclo e gestação compartilham uma página. Os atalhos de dois cursos para a mesma página contam uma única vez. As experiências de realidade aumentada, os jogos de fuga e os aplicativos nativos ficam fora desta bateria.

## Reprodução

Na raiz do repositório, instale as dependências de teste e o Chromium do Playwright. A variável de ambiente CHROMIUM permite indicar um binário local. O primeiro parâmetro é a pasta que contém as páginas. Para o diagnóstico, use uma cópia da revisão anterior 0695fdf fora da pasta atual. Os controles são acionados por script no navegador, com armazenamento isolado e sem tráfego externo. Os testes não exigem conta, dados de aluno ou envio de resultados.

```sh
npm install
npx playwright install chromium
node tests/fidelidade/audit.cjs . reaplicacao 10
node tests/fidelidade/audit.cjs . confirmacao 10
node tests/fidelidade/estresse.mjs .
node tests/perfil-fisiologico.cjs
node tests/perfis-72.cjs
```

Acrescente o nome do grupo ao último parâmetro dos comandos do navegador para executar um subconjunto. Grupos disponíveis incluem celular, muscular, endocrino, outros, uti, volumes e ritmo. O programa grava em results, com um arquivo JSON por entrada, etapa e tela. Os índices são identificadores do catálogo e não representam a numeração do caderno. O código de saída indica falha quando uma entrada perde o corte ou apresenta um bloqueio.

## Critérios de interpretação

Dez tamanhos de tela por entrada, com quatro observações em cada um. O diagnóstico e a reaplicação usam as mesmas situações. A confirmação troca parâmetros ou a sequência. Alguns testes avançam o relógio do modelo ou o integrador de forma determinística. O teste numérico de estresse combina valores extremos da Viagem do Oxigênio. A grade não é uma amostra de pessoas.

As escalas adaptam a escolha de perfil aos controles de cada modelo. Cada componente vale um ponto. Em verificações repetidas vale a fração observada.

- **C1** considera resposta registrada, mudança entre leituras sucessivas, critério fisiológico do roteiro, variedade de leituras e contexto. O último item divide o ponto entre identificação da situação no roteiro e presença de texto explicativo na página. Ele não mede aprendizagem.
- **C2** considera presença de controles e texto, largura da página, fração de alvos de 44 × 44 px, observações identificadas, limites dos controles deslizantes, reabertura após recarga, integridade dos valores em tela, erros e recursos de código, disponibilidade após reinício ou restauração e acerto dos quatro critérios. Os alvos são os controles acionados com dimensões disponíveis ou uma amostra de botões visíveis. A largura admite diferença de até 3 px. O ensaio não equivale a uma auditoria de acessibilidade ou a testes em aparelhos físicos.
- **Corte por entrada** exige médias de pelo menos 4,5/5 e 9/10, antes de arredondar. Falha de execução ou de uma verificação fisiológica bloqueia a aprovação, mesmo com médias altas.
- **Alcance** limitado a testes de software, relações fisiológicas e comparação com referências publicadas. As notas são automáticas. Não há parecer de avaliadores humanos nem previsão clínica individual validada.

## Critérios por entrada

### Osmose e equilíbrio hidroeletrolítico

[osmose-equilibrio-hidroeletrolitico.html](../osmose-equilibrio-hidroeletrolitico.html)

Conservar a água total e distinguir osmolalidade, tonicidade e pressão osmótica.

O adulto de 70 kg é uma referência. A edição isolada dos íons não exige eletroneutralidade.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4672008/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6354080/)

### Homeostase tricompartimental

[homeostase-integrada-tricompartimental.html](../homeostase-integrada-tricompartimental.html)

Conferir potencial de repouso, resposta ao Na⁺, permeabilidade à água e volumes.

Os 50 ms são uma hipótese do modelo. A capacitância e o tempo de resposta variam entre células.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5100995/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7711227/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC4672008/)

### Potencial de ação da membrana

[potencial-acao-membrana.html](../potencial-acao-membrana.html)

Distinguir estímulo fraco e bloqueio de Na⁺. Conferir a repolarização com menor corrente de K⁺.

O traçado é esquemático. Os bloqueios ilustram mecanismos sem prever a resposta a uma dose.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK11003/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK546639/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC2215186/)

### Neurônio interativo

[neuronio-interativo.html](../neuronio-interativo.html)

Sincronizar voltagem, fase, comportamento dos canais e condução saltatória.

As faixas refratárias são ilustrativas. Não há um segundo estímulo para medir refratariedade.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK11146/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK538143/)

### Transporte secundário por SGLT

[transporte-ativo-secundario-sglt.html](../transporte-ativo-secundario-sglt.html)

Separar efeito da ATPase e inibição do cotransportador. Verificar a estequiometria de cada isoforma.

Os fluxos são frações do máximo de cada isoforma. O modelo omite reversão do fluxo e transporte passivo de glicose.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7258222/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4137142/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC13086521/)

### Potencial ventricular

[potencial-acao-cardiaco.html](../potencial-acao-cardiaco.html)

Conferir duração e amplitude da fase 0, platô, repolarização e DPA₉₀ em cenários farmacológicos.

Os tempos descrevem o traçado simulado. A DPA₉₀ não mede diretamente QT ou refratariedade.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK542291/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK482322/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC7848595/)

### Contração muscular esquelética

[contracao-muscular-esqueletica.html](../contracao-muscular-esqueletica.html)

Comparar abalo, bloqueio da junção, rigor e somação tetânica.

O modelo usa tempo ampliado e frações ilustrativas de força e cálcio. Os valores não representam doses.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5425715/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6916202/)

### Acoplamento excitação–contração

[acoplamento-excitacao-contracao.html](../acoplamento-excitacao-contracao.html)

Separar o potencial graduado de placa do potencial de ação e acompanhar o retorno ao basal.

A escala elétrica é relativa. A duração das etapas serve à visualização e não mede latências em milissegundos.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10756823/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC5425715/)

### Contração muscular e sarcômero

[contracao-muscular-sarcomero.html](../contracao-muscular-sarcomero.html)

Seguir o sinal da junção ao sarcômero e distinguir deslizamento de redução do comprimento dos filamentos.

A anatomia é fixa e os traços representam etapas. A animação não mede dimensões do sarcômero.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6916202/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK28204/)

### Ações musculares

[contracoes-musculares-interativas.html](../contracoes-musculares-interativas.html)

Relacionar comprimento, braço de momento, força ativa e passiva e sentido da ação do bíceps.

O modelo aproxima a mecânica do cotovelo e não integra a inércia do segmento. O teto excêntrico de 1,4 vez a força isométrica é ilustrativo.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6189274/) · [Fonte 2](https://pubmed.ncbi.nlm.nih.gov/16416319/)

### Hill e isocinético

[modelos-hill-isocinetico.html](../modelos-hill-isocinetico.html)

Distinguir encurtamento, alongamento ativo e movimento passivo, com o dinamômetro em pausa.

O ganho excêntrico varia entre pessoas e protocolos. O pico e a média da potência aparecem em módulo, com sinal na potência instantânea.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10011336/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6189274/)

### Recrutamento de unidades motoras

[recrutamento-unidades-motoras.html](../recrutamento-unidades-motoras.html)

Distinguir capacidade central, recrutamento, frequência e efeito do tempo sob carga sustentada.

As 24 unidades são representativas. A curva de fadiga usa o tempo de referência de cada tarefa e não prevê o tempo de falha individual.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5629984/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4908014/)

### Da intenção ao movimento

[da-intencao-ao-movimento.html](../da-intencao-ao-movimento.html)

Distinguir capacidade de resposta e eventos que de fato ocorrem quando falha a transmissão.

A faixa de frequências e os limiares representam um conjunto teórico de unidades motoras. O gesto não é uma avaliação neurológica.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5629984/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10756823/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC5425715/)

### Homeostase do cálcio

[homeostase-do-calcio.html](../homeostase-do-calcio.html)

Conferir cálcio total, estimativa ionizada, fosfato e PTH antes da evolução hormonal.

O modelo supõe pH e albumina constantes. A fração ionizada pode variar em outras condições.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK482128/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK279023/)

### Mecanotransdução óssea

[mecanotransducao-lei-de-wolff.html](../mecanotransducao-lei-de-wolff.html)

Comparar quatro cargas e verificar se o repouso no leito desloca o estímulo para desuso.

Microdeformação e trajetória de densidade mineral são estimativas didáticas por atividade.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7310270/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013332/)

### Lei de Poiseuille

[lei-de-poiseuille.html](../lei-de-poiseuille.html)

Comparar o fluxo em L/min com o cálculo independente a partir de raio, viscosidade, pressão e comprimento.

A equação representa fluxo laminar e estacionário em tubo rígido. O fluxo de um segmento pode diferir do débito total.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK538308/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4551211/)

### Sangue e hematopoiese

[sangue.html](../sangue.html)

Relacionar Hb, SaO₂ e CaO₂. Verificar o consumo por Fick, a reserva de referência e a pressão de pulso.

O perfil basal usa Hb de 14,3 g/dL e demanda máxima de 3.000 mL/min. A estimativa de pressão é aproximada e não define aptidão na hemorragia.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK470455/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8910717/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC2439521/) · [Fonte 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC4974855/)

### Biofeedback respiratório · PC

[biofeedback-respiratorio.html](../biofeedback-respiratorio.html)

Somar inspiração, pausa, expiração e pausa final. Comparar 60 dividido pela duração do ciclo com o visor.

O programa orienta o ritmo. Não registra a ventilação espontânea nem mede volume corrente.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709795/)

### Biofeedback · smartphone

[biofeedback-respiratorio-smartphone.html](../biofeedback-respiratorio-smartphone.html)

Repetir os ritmos do PC e comparar também os ciclos personalizados de 11 e 9 segundos.

A verificação usa tela emulada. Sensores e áudio do aparelho ficaram fora do teste.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709795/)

### Viagem do Oxigênio

[viagem-o2/cabine/index.html?curso=educacao-fisica](../viagem-o2/cabine/index.html?curso=educacao-fisica)

Percorrer as nove paradas. Comparar ar inspirado, ventilação, transporte de O₂, débito e retorno venoso. Testar também a conservação de fluxo e de O₂.

A viagem utiliza um exemplo próprio de esforço intenso. A PVC é aproximada por zero. A estabilidade das equações não valida previsões humanas.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK470455/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK499818/) · [Fonte 3](https://www.ncbi.nlm.nih.gov/books/NBK57139/) · [Fonte 4](https://journals.physiology.org/doi/full/10.1152/advan.90063.2026)

### Box do Atleta

[atleta-box.html](../atleta-box.html)

Avançar quatro intervalos de dez minutos com cargas crescentes e uma redução. Acompanhar FC, ventilação, temperatura e intensidade atingida.

A resposta térmica e a hidratação dependem do atleta e das condições ambientais. Os cenários não constituem prescrição.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236/) · [Fonte 2](https://bjsm.bmj.com/content/49/22/1432.long)

### Eixos endócrinos

[endocrino/index.html](../endocrino/index.html)

Comparar T4 e TSH com as mesmas entradas nos dois painéis. Distinguir falha adrenal, supressão exógena e resistência renal ao ADH.

O painel integrado conserva a influência dos outros eixos. As concentrações são ilustrativas.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK459247/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK278958/)

### Ciclo menstrual

[endocrino/ciclo/index.html?modo=ciclo](../endocrino/ciclo/index.html?modo=ciclo)

Em ciclos de 21 e 35 dias, o pico de estradiol precede o de LH. A ruptura vem depois, seguida da subida de progesterona.

A fase lútea dura 14 dias por construção. O ciclo não prevê fertilidade nem a resposta individual ao exercício.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK279054/)

### Gestação e puerpério

[endocrino/ciclo/index.html?modo=gestacao](../endocrino/ciclo/index.html?modo=gestacao)

Conferir hCG total com as medianas da coorte Generation R e comparar prolactina e LH com e sem amamentação.

As medianas representam grupos. As semanas fora desse intervalo e as curvas do puerpério são ilustrativas.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4584104/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK278962/)

### Transição menopausal

[endocrino/menopausa/index.html](../endocrino/menopausa/index.html)

Separar o máximo de LH da ovulação e do pico lúteo de progesterona. Verificar a falta de ovulação e a retroalimentação na pós-menopausa.

A primeira trajetória é uma referência. A reserva folicular e as etapas são predefinidas e a transição real varia.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK279050/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK279054/)

### Tireoide

[endocrino/thyroid.html](../endocrino/thyroid.html)

Comparar estímulo por anticorpos, ausência glandular, falha hipofisária e resposta à entrada de T4.

As pequenas diferenças restantes refletem o efeito de outros eixos. O estímulo relativo não é um resultado de exame.

[Fonte 1](https://www.ncbi.nlm.nih.gov/books/NBK278958/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK285561/)

### Cortisol

[endocrino/cortisol.html](../endocrino/cortisol.html)

Verificar o ritmo diário, a resposta ao esforço, a passagem pela meia-noite e a distinção entre falhas adrenal e hipofisária.

Cortisol e ACTH usam unidades relativas. O algoritmo ilustra relações temporais, sem prever dosagem, desempenho ou perda muscular.

[Fonte 1](https://pubmed.ncbi.nlm.nih.gov/18787373/) · [Fonte 2](https://www.ncbi.nlm.nih.gov/books/NBK459247/)

### Da água à linfa

[da-agua-a-linfa/index.html](../da-agua-a-linfa/index.html)

Conferir se a entrada menos a drenagem reproduz o saldo no interstício. Comparar filtração maior e ausência de bombeamento.

Os fluxos representam uma janela local de tecido e o início de cada condição. Não correspondem à drenagem corporal total.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9899645/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11025659/)

### Ventilação pulmonar neonatal

[ventilacao-pulmonar-neonatal.html](../ventilacao-pulmonar-neonatal.html)

VE e VA por ciclo, PaCO₂ inversa à VA, fração desperdiçada entre 0 e 1 e resposta do volume à pressão inspiratória.

Modelo de um compartimento. PĒCO₂ inferida, sem capnografia independente nem ventilação de alta frequência. Sem uso clínico.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7193706/) · [Fonte 2](https://pubmed.ncbi.nlm.nih.gov/24651232/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC6212367/) · [Fonte 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC7729247/)

### UTI fisiológica

[fisioterapia/uti-fisiologica.html](../fisioterapia/uti-fisiologica.html)

Pplat − PEEP, equação alveolar completa, conservação de O₂ por Fick e retenção de albumina na ultrafiltração convencional.

R fixo de 0,8 ao nível do mar. Membrana idealizada de hemodiálise convencional. Casos didáticos sem validação clínica para prognóstico ou tratamento.

[Fonte 1](https://heeoe.hee.nhs.uk/sites/default/files/dr_alec_hurley_fit_to_fly_11.10.2018.pdf#page=31) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10175734/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC4998810/) · [Fonte 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC6168921/) · [Fonte 5](https://www.merckmanuals.com/en-ca/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders)

### Eletrocardiografia

[eletrocardiografia.html](../eletrocardiografia.html)

FC e RR devem concordar nas duas velocidades do papel. A média inclui a pausa da extrassístole. DII deve equivaler a DI + DIII.

Traçado sintético periódico com morfologia ilustrativa. A média corresponde à sequência programada. Sem finalidade diagnóstica.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9563889/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13400077/) · [Fonte 3](https://www.ncbi.nlm.nih.gov/books/NBK549803/)

### Espirometria

[espirometria.html](../espirometria.html)

Conferir volumes e VEF₁/CVF, obstrução, resposta ao broncodilatador e exclusão do esforço insuficiente.

A adaptação usa referências brasileiras em vez de GLI, interpolação dos 13 aos 19 anos e controle didático de esforço. A idade vai de 3 a 85 anos e a altura varia conforme o perfil.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6794117/) · [Fonte 2](https://publications.ersnet.org/content/erj/60/1/2101499/) · [Fonte 3](https://www.scielo.br/j/jbpneu/a/nghPbdTysCp3SvGDQBCn7hg/?lang=en) · [Fonte 4](https://jbp.org.br/Content/imagebank/pdf/2007_33_4_8_portugues.pdf)

### Pletismografia

[pletismografia.html](../pletismografia.html)

Conferir CPT, CRF, VR, resistência, restrição e aprisionamento. Excluir medições com erro técnico.

GLI 2021 abrange pessoas de ascendência europeia dos 5 aos 80 anos. A técnica, a resistência e a diluição de hélio são aproximações. A altura varia com a idade.

[Fonte 1](https://publications.ersnet.org/content/erj/57/3/2000289) · [Fonte 2](https://doi.org/10.1183/13993003.01519-2022) · [Fonte 3](https://publications.ersnet.org/highwire/markup/item_fulltext/600051) · [Fonte 4](https://publications.ersnet.org/content/erj/60/1/2101499/)

### Variabilidade cardiovascular

[variabilidade-cardiovascular.html](../variabilidade-cardiovascular.html)

Verificar bandas respiratórias, FC e RMSSD em série conhecida. Omitir a coerência quando há uma única janela de Welch. Limpar resultados sem dados.

CSV alternado usado para testar a aritmética. Janelas curtas e sobrepostas limitam inferências. A coerência não estabelece causalidade.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7082649/) · [Fonte 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8866558/) · [Fonte 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC9157524/)

### Variabilidade experimental

[variabilidade-experimental.html](../variabilidade-experimental.html)

Comparar FC absoluta e variação desde o repouso. Conferir recuperação humana, PAS e acoplamento nos ratos, além da relação FC–RR na atividade.

Grupos, séries e respostas são exemplos sintéticos. As amplitudes e os tempos entre espécies não são diretamente comparáveis.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10290603/) · [Fonte 2](https://pubmed.ncbi.nlm.nih.gov/15153676/) · [Fonte 3](https://pubmed.ncbi.nlm.nih.gov/6485830/)

### Biofeedback · fisioterapeuta

[biofeedback-respiratorio-smartphone.html?percurso=fisioterapia&versao=fisioterapeuta](../biofeedback-respiratorio-smartphone.html?percurso=fisioterapia&versao=fisioterapeuta)

Verificar o ritmo respiratório comum na edição profissional com pausas e mudanças de duração.

A auditoria não avaliou indicação clínica de protocolos perioperatórios.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709795/)

### Biofeedback · usuário

[biofeedback-respiratorio-smartphone.html?percurso=fisioterapia&versao=usuario](../biofeedback-respiratorio-smartphone.html?percurso=fisioterapia&versao=usuario)

Conferir os ritmos disponíveis na interface simplificada e o valor mostrado após edição manual.

A leitura é uma opção de ritmo e não informa a resposta fisiológica de quem pratica.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709795/)

### Respirar · versão web

[respirar/index.html](../respirar/index.html)

Repetir os ritmos fixos e personalizados no aplicativo web independente.

A verificação ficou restrita à versão web, sem ensaio de notificações ou de instalação nativa.

[Fonte 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709795/)

