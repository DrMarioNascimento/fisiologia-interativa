# Perfil fisiológico dos simuladores de Educação Física

O painel funciona em Hemodinâmica, Retorno venoso, Loop cardíaco, Ventilação pulmonar, Curva da hemoglobina, Cardiopulmonar integrado, Fick e Consumo de O₂. Use exemplos fictícios de adultos. Este é um modelo de ensino, sem finalidade de diagnóstico, prescrição ou previsão individual.

## Como reproduzir as atividades

1. Abra **Perfil fisiológico** e escolha **Restaurar perfil do caderno**. Em cada página, selecione a condição que consta do enunciado.
2. Para comparar pessoas, escolha o perfil em **Básico**, confira os parâmetros em **Avançado** e selecione a condição em **Exercício**. Ao aplicar, a seleção passa a valer nas páginas compatíveis da mesma origem, no mesmo navegador.
3. A faixa identifica o perfil e a condição salvos. Os botões e controles próprios de cada página permitem experimentar mudanças locais sem propagá-las. Para repetir a comparação, reaplique o perfil. Casos especiais, como alterações clínicas e ventilação mecânica, têm parâmetros próprios.
4. O perfil usa somente o armazenamento local do navegador, chave `ef.perfil.v1`. A restauração remove essa chave. Se a gravação estiver bloqueada, a aplicação vale na página aberta.

## Como comparar esforços

- **Mesma fração da reserva**. VO₂ de repouso + fração × (VO₂máx − VO₂ de repouso). Leve, moderado e intenso usam aproximadamente 32%, 44% e 77%. A massa e a aptidão podem mudar o custo absoluto.
- **Mesmo consumo absoluto**. Os alvos são 1.150, 1.500 e 2.450 mL/min. A fração da reserva muda conforme o perfil.
- **Mesma potência de pedalada**. A estimativa em mL/min é 10,8 × W + 7 × massa em kg, aproximação da [equação de cicloergometria de membros inferiores](https://pmc.ncbi.nlm.nih.gov/articles/PMC5919631/). É uma aproximação para exercício estável.
- **Maratona e máximo**. O atleta de exemplo tem 72 kg, VO₂máx de 5,10 L/min e FC máxima de 190 bpm. O exemplo sustentado usa 80% do máximo. No perfil personalizado, valem os limites da pessoa simulada.
- **Resistido**. Os três exemplos usam 30%, 50% e 70% de 1RM, oito repetições de dois segundos, 50% de musculatura ativa e pausa de 120 s. No caso personalizado, o modo estático usa % da contração voluntária máxima. A pressão representa um pico em janela curta, o VO₂ descreve a parcela aeróbia e a ventilação representa os ciclos respirados na série. A Valsalva breve altera a pressão intratorácica e o enchimento. Não equivale à simulação de apneia prolongada.

## O que foi calibrado

| Referência humana | Uso e limite |
|---|---|
| [FRIEND, tabela 4](https://pubmed.ncbi.nlm.nih.gov/26455884/) | Médias de VO₂máx em esteira por faixa de idade e sexo, com interpolação entre centros das faixas. Antes dos 20 anos usa-se a primeira faixa adulta. O perfil padrão é uma referência didática de 70 kg. |
| [Nadler et al.](https://pubmed.ncbi.nlm.nih.gov/21936146/), [Tanaka et al.](https://pubmed.ncbi.nlm.nih.gov/11153730/) e [Cunningham](https://pubmed.ncbi.nlm.nih.gov/7435418/) | Volemia em função de sexo, massa e estatura, FC máxima estimada por 208 − 0,7 × idade e escala de repouso proporcional a 500 + 22 × massa livre de gordura. Esta última é normalizada para 250 mL/min com 56 kg de massa livre de gordura. O adulto do caderno mantém a FC máxima de 190 bpm. |
| [Cicloergômetro reclinado, tabela 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10213206/) | Em decúbito dorsal a 50, 100 e 150 W, os aumentos médios de FC foram 32,2, 54 e 75 bpm. As variações de PAS foram +25,2, +48,8 e +62,4 mmHg e as de PAD foram −1,5, +1,4 e +3,2 mmHg. Aplicam-se as variações ao repouso do modelo, com ajuste pela intensidade relativa. A pressão radial invasiva do estudo tem valor basal próprio. Acima de 150 W a resposta é aproximada. |
| [Leg press, de Sousa et al.](https://pubmed.ncbi.nlm.nih.gov/23843476/) | Sete homens. A 70% de 1RM e 20 repetições em 60 s com intervalo de 120 s, FC de 145 ± 20 bpm e picos digitais de 192,4 ± 20,0 e 113,1 ± 15,4 mmHg. Calibração dos ganhos com musculatura ativa de 80% como hipótese de grupo grande, sem Valsalva. O exemplo pesado de oito repetições tem outra duração. |
| [Ciclistas e controles](https://pubmed.ncbi.nlm.nih.gov/15470316/) | Conferência de ordem de grandeza. O estudo encontrou VO₂máx relativo médio de 73,7 ± 7,0 e 47,4 ± 7,5 mL/kg/min. Os dois exemplos do caderno atingem 70,8 e 44,3 mL/kg/min. |
| [Severinghaus](https://pubmed.ncbi.nlm.nih.gov/35496/), [troca gasosa no exercício](https://pmc.ncbi.nlm.nih.gov/articles/PMC8315793/) e [altitude](https://pubmed.ncbi.nlm.nih.gov/37326993/) | Curva de saturação deslocada pela P50. Gradiente alvéolo-arterial crescente até cerca de 23 mmHg no máximo da referência. Queda média da PaO₂ em hipóxia aguda de aproximadamente 12 mmHg por 1.000 m como comparação de escala. Sem aclimatação. |

A distribuição de gordura, a hemoglobina inicial, os efeitos de treino, modalidade, hidratação e a magnitude da Valsalva são hipóteses didáticas ajustáveis. Sexo orienta estimativas populacionais. As relações automáticas não medem o indivíduo. O modelo não contempla doenças associadas, condicionamento específico de todas as modalidades, fadiga até a falha nem toda combinação de valores extremos. Os alvos de calibração tampouco são uma validação independente.

## Conferências de coerência

- DC = FC × VS / 1.000. A pressão atrial direita de referência é 3 mmHg no repouso. O retorno médio em regime é igual ao DC. O caso clássico de Guyton com pressão atrial de 0 mmHg é separado.
- PAM estimada = PAD + (PAS − PAD) / 3. RPT = (PAM − pressão venosa central) / DC. O loop usa Windkessel de três elementos. A pressão média integrada pode diferir da estimativa, sobretudo após ajuste manual. Não se simula amplificação periférica de pulso. Os volumes ventriculares do integrado são aproximações da alça.
- A ventilação alveolar determina a PaCO₂. A pressão barométrica e o gradiente alvéolo-arterial alteram a PaO₂. A curva de dissociação usa pH, temperatura e PCO₂. A atividade da hemoglobina a 40 mmHg investiga um ponto fixo da curva, diferente da saturação arterial do perfil.
- CaO₂ = 1,34 × Hb × SaO₂/100 + 0,003 × PaO₂. VO₂ em mL/min = DC em L/min × (CaO₂ − CvO₂) em mL/dL × 10. A extração tem limites didáticos de 77% ou 85% conforme o perfil e piso de SvO₂ de 15%. Se a oferta ou a ventilação limita o consumo, aparece um aviso. A ventilação espontânea é recalculada para o consumo atingido.
- Os modelos compartilham valores internos antes do arredondamento. Não se deve refazer uma conta com parcelas arredondadas esperando igualdade de todas as casas.

Execute `node tests/perfil-fisiologico.cjs` na raiz para verificar as referências, os modos, os limites, o armazenamento e as identidades em 2.112 combinações. A varredura avalia consistência matemática. A demonstração no navegador e a conferência das respostas do caderno são etapas adicionais.
