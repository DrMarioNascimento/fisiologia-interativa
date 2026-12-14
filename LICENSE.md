# Fisiologia Interativa — Licença de Uso Educacional Restrito

Copyright © 2026 Mário César Nascimento. Todos os direitos reservados.


## Identidade editorial — 14/12/2026

**Assinatura institucional:** © Prof. Mário César Nascimento, PhD · Fisiologia Interativa. Nos jogos expressamente vinculados ao **Universo MOSAICO**, acrescenta-se a identidade **Studio Dragon Games · Universo MOSAICO · Criação e Desenvolvimento**, mantendo a identificação disciplinar e a autoria específica de cada obra. O selo não se aplica automaticamente a outros simuladores ou jogos.

As titularidades, autorizações, restrições, referências e créditos existentes permanecem inalterados.

## 1. Titularidade declarada

O projeto **Fisiologia Interativa** é apresentado como criação intelectual
pessoal de **Mário César Nascimento**, autor e titular declarado.

A disponibilização pública deste repositório não representa cessão,
transferência, renúncia ou abandono de direitos autorais ou de quaisquer outros
direitos aplicáveis.

## 2. Abrangência

Esta licença abrange os simuladores, códigos-fonte, elementos visuais,
animações, textos, organização didática e demais componentes originais do
projeto.

O código do tutor, incluindo a API em `server/`, os roteiros, os catálogos e as
instruções enviadas ao modelo de inteligência artificial, integra o projeto e
está sujeito a estas mesmas condições.

## 3. Uso permitido

É permitido acessar e executar os simuladores disponibilizados pelo autor para:

- estudo e aprendizagem individual;
- utilização por estudantes em atividades educacionais;
- demonstração por docentes em aulas e atividades acadêmicas;
- avaliação não comercial do funcionamento dos simuladores.

Essa autorização limita-se ao uso funcional dos simuladores tal como
disponibilizados pelo autor. As cópias técnicas temporárias indispensáveis à
visualização e à execução no navegador não constituem autorização para
redistribuição.

## 4. Usos que exigem autorização prévia

Sem autorização prévia, expressa e escrita do titular, não é permitido:

- copiar, baixar ou redistribuir o código-fonte, salvo quando tecnicamente
  indispensável à execução autorizada;
- modificar, adaptar, traduzir ou criar obras derivadas;
- republicar, hospedar ou disponibilizar os simuladores em outro site,
  plataforma, aplicativo ou repositório;
- incorporar o código, os elementos visuais, as animações ou a organização
  didática em outros projetos;
- remover, ocultar ou alterar avisos de autoria e créditos;
- vender, sublicenciar, ceder ou explorar economicamente o projeto;
- utilizar o projeto ou suas partes para fins comerciais;
- utilizar o projeto ou suas partes para treinar, ajustar ou avaliar sistemas
  de inteligência artificial;
- apresentar o projeto, integral ou parcialmente, como criação de outra pessoa
  ou instituição.

Qualquer uso não previsto na seção 3 depende de autorização individual do
titular. Uma autorização concedida para determinada finalidade não implica
autorização para outras formas de utilização.

Todos os direitos não expressamente concedidos neste documento permanecem
reservados ao titular.

## 5. Autoria e créditos

**Autor e titular declarado:** Mário César Nascimento, PhD  
**Projeto:** Fisiologia Interativa  
**País:** Brasil  
**Ano:** 2026

Os avisos de autoria e créditos presentes no projeto devem ser preservados,
conforme a seção 4.

## 6. Componentes de terceiros

Elementos de terceiros utilizados pelo projeto permanecem sob as licenças e os
termos de seus respectivos titulares e não são abrangidos por esta licença,
em especial:

- as fontes tipográficas carregadas do Google Fonts (Inter, Space Grotesk,
  Instrument Serif, JetBrains Mono e IBM Plex Mono), distribuídas sob a SIL
  Open Font License;
- o serviço de inteligência artificial de terceiros (Google Gemini) que gera as
  respostas personalizadas do tutor, cujo uso também se submete aos termos do
  provedor;
- as ferramentas usadas apenas no desenvolvimento, como o Playwright, sob suas
  próprias licenças;
- obras, artigos e demais referências bibliográficas citados nos simuladores.

### Modelos e bibliotecas das experiências de realidade aumentada

Os modelos e as texturas procedurais de `ra/musculo-sarcomero/`, `ra/potencial-membrana/`, `ra/starling/` e `ra/juncao-neuromuscular/` integram os componentes originais do projeto. Essas experiências não acrescentam um modelo anatômico externo; as referências bibliográficas não transferem direitos sobre os artigos citados.

| Componente | Uso e atribuição | Licença preservada |
|---|---|---|
| `ra/assets/coracao.glb` | *Realistic Human Heart*, de neshallads; somente Vista Externa no Coração em ação, também utilizado na Pleura e no Retorno venoso | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br) |
| `ra/assets/coracao-interno.glb` | Vista Interna derivada do BodyParts3D © The Database Center for Life Science; conserva a licença dos arquivos usados na origem | [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en) |
| Three.js | Renderização 3D e exportação dos modelos | [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE) |
| `<model-viewer>` | Visualização e abertura dos modelos em RA | [Apache 2.0](https://github.com/google/model-viewer/blob/v4.1.0/LICENSE) |

A licença restrita dos componentes originais deste projeto **não substitui nem restringe** as licenças dos modelos e bibliotecas de terceiros. Os créditos, as adaptações e a procedência estão em [ra/assets/ATRIBUICAO.md](ra/assets/ATRIBUICAO.md), [ra/coracao/ATTRIBUTION.md](ra/coracao/ATTRIBUTION.md) e [ra/coracao/LICENSE.md](ra/coracao/LICENSE.md). O uso da nomenclatura Z-Anatomy é identificado nessa documentação; suas malhas não fazem parte desta migração.

Os batimentos de cada área cardíaca (segmento) foram cuidadosamente calculados pelo **Prof. Mário César Nascimento, PhD**, e sincronizados ao ciclo cardíaco simulado. Esse crédito se refere ao trabalho de animação e cálculo do simulador; não transfere a autoria dos modelos anatômicos de terceiros ao autor do projeto.

## 7. Vínculo institucional

A vinculação profissional do autor ao CEFID/UDESC é indicada apenas como
informação acadêmica. Ela não transfere, por si só, a autoria ou a titularidade
declaradas neste documento nem identifica a Universidade como licenciadora
deste projeto.

## 8. Ausência de garantia

Os simuladores são disponibilizados para finalidades educacionais e
demonstrativas, no estado em que se encontram, sem garantia de qualquer
espécie. O autor não oferece garantia de adequação clínica, terapêutica,
diagnóstica ou profissional e não se responsabiliza por decisões tomadas
exclusivamente com base nos simuladores. O projeto não substitui a orientação
docente nem a orientação profissional em saúde.

As respostas personalizadas do tutor são geradas por inteligência artificial,
podem conter imprecisões, não foram revisadas individualmente pelo autor e não
substituem o material didático, as aulas nem orientação profissional.

## 9. Pedidos de autorização

Pedidos de autorização para usos não previstos na seção 3 devem ser
encaminhados ao titular pelo perfil do GitHub
[DrMarioNascimento](https://github.com/DrMarioNascimento).

## 10. Idioma

Este documento é redigido em português, e a versão em português prevalece. A
tradução para o inglês abaixo é fornecida apenas por conveniência.

---

## English translation

*This translation is provided for convenience only. In case of any discrepancy, the Portuguese version prevails.*

# Fisiologia Interativa — Restricted Educational Use License

Copyright © 2026 Mário César Nascimento. All rights reserved.

## 1. Declared ownership

The **Fisiologia Interativa** project is presented as the personal intellectual
creation of **Mário César Nascimento**, its declared author and rights holder.

Making this repository publicly available does not constitute an assignment,
transfer, waiver or abandonment of copyright or of any other applicable rights.

## 2. Scope

This license covers the simulators, source code, visual elements, animations,
texts, didactic organization and other original components of the project.

The tutor code, including the API in `server/`, the scripts, the catalogs and
the instructions sent to the artificial intelligence model, is part of the
project and is subject to these same terms.

## 3. Permitted use

You may access and run the simulators made available by the author for:

- individual study and learning;
- use by students in educational activities;
- demonstration by teachers in classes and academic activities;
- non-commercial evaluation of how the simulators work.

This permission is limited to the functional use of the simulators as made
available by the author. Temporary technical copies that are essential for
viewing and running them in a browser do not constitute permission to
redistribute.

## 4. Uses that require prior permission

Without the prior, express and written permission of the rights holder, you may
not:

- copy, download or redistribute the source code, except where technically
  essential for authorized execution;
- modify, adapt, translate or create derivative works;
- republish, host or make the simulators available on another website,
  platform, application or repository;
- incorporate the code, visual elements, animations or didactic organization
  into other projects;
- remove, hide or alter authorship notices and credits;
- sell, sublicense, assign or otherwise economically exploit the project;
- use the project or any part of it for commercial purposes;
- use the project or any part of it to train, fine-tune or evaluate artificial
  intelligence systems;
- present the project, in whole or in part, as the creation of another person
  or institution.

Any use not covered by section 3 requires individual permission from the rights
holder. Permission granted for a given purpose does not imply permission for
other forms of use.

All rights not expressly granted in this document remain reserved to the rights
holder.

## 5. Authorship and credits

**Declared author and rights holder:** Mário César Nascimento, PhD  
**Project:** Fisiologia Interativa  
**Country:** Brazil  
**Year:** 2026

Authorship notices and credits present in the project must be preserved, as set
out in section 4.

## 6. Third-party components

Third-party elements used by the project remain under the licenses and terms of
their respective owners and are not covered by this license, in particular:

- the typefaces loaded from Google Fonts (Inter, Space Grotesk, Instrument
  Serif, JetBrains Mono and IBM Plex Mono), distributed under the SIL Open Font
  License;
- the third-party artificial intelligence service (Google Gemini) that
  generates the tutor's personalized answers, whose use is also subject to the
  provider's terms;
- tools used only in development, such as Playwright, under their own licenses;
- works, articles and other bibliographic references cited in the simulators.

### Augmented reality models and libraries

The procedural models and textures in `ra/musculo-sarcomero/`, `ra/potencial-membrana/`, `ra/starling/` and `ra/juncao-neuromuscular/` are original project components. These experiences add no external anatomical model; bibliographic references do not transfer rights to the cited papers.

| Component | Use and attribution | Preserved license |
|---|---|---|
| `ra/assets/coracao.glb` | *Realistic Human Heart* by neshallads; External View only in Heart in action, also used in Pleura and Venous return | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `ra/assets/coracao-interno.glb` | Internal View derived from BodyParts3D © The Database Center for Life Science; retains the license of the source files used | [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en) |
| Three.js | 3D rendering and model export | [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE) |
| `<model-viewer>` | Model viewing and augmented reality | [Apache 2.0](https://github.com/google/model-viewer/blob/v4.1.0/LICENSE) |

The restricted license for this project's original components **does not replace or restrict** third-party model and library licenses. Credits, changes and provenance are documented in [ra/assets/ATRIBUICAO.md](ra/assets/ATRIBUICAO.md), [ra/coracao/ATTRIBUTION.md](ra/coracao/ATTRIBUTION.md) and [ra/coracao/LICENSE.md](ra/coracao/LICENSE.md). Z-Anatomy nomenclature is identified there; its meshes are not part of this migration.

The beating movements for each cardiac area (segment) were carefully calculated by **Mário César Nascimento, PhD**, and synchronized with the simulated cardiac cycle. This credits the simulator's animation and calculation work; it does not transfer authorship of third-party anatomical models to the project author.

## 7. Institutional affiliation

The author's professional affiliation with CEFID/UDESC is stated for academic
information only. It does not, by itself, transfer the authorship or ownership
declared in this document, nor does it identify the University as the licensor
of this project.

## 8. No warranty

The simulators are provided for educational and demonstration purposes, as is,
without warranty of any kind. The author offers no warranty of clinical,
therapeutic, diagnostic or professional fitness and is not responsible for
decisions made solely on the basis of the simulators. The project does not
replace guidance from teachers or professional health advice.

The tutor's personalized answers are generated by artificial intelligence, may
contain inaccuracies, have not been individually reviewed by the author and do
not replace the course materials, classes or professional advice.

## 9. Permission requests

Requests for permission for uses not covered by section 3 should be sent to the
rights holder through the GitHub profile
[DrMarioNascimento](https://github.com/DrMarioNascimento).

## 10. Language

This document is written in Portuguese, and the Portuguese version prevails.
The English translation is provided for convenience only.

### Modelos originais — Viagem ao osso vivo

As geometrias procedurais, texturas e animações de `ra/osso-vivo/` integram a obra original abrangida por esta licença. NIAMS, Tu et al., Salo et al., estudos da rede lacunocanalicular e da associação colágeno/mineral são referências conceituais, não fontes de modelos 3D ou texturas incorporados. As imagens apresentadas como inspiração não foram copiadas ou distribuídas. As licenças de Three.js e model-viewer permanecem próprias de seus titulares.

## Endereço de apresentação — 14 de outubro de 2026

O portal de apresentação do autor usa o endereço abaixo. Este endereço não altera a hospedagem própria do recurso, a titularidade ou as permissões desta licença.

https://www.drmarionascimento.com.br/

## Endereços oficiais do projeto — 14 de outubro de 2026

- Educação Física: https://fisiologia.drmarionascimento.com.br/
- Fisioterapia: https://fisiologia.drmarionascimento.com.br/fisioterapia/

A atualização dos endereços mantém as condições de uso educacional e os créditos existentes.

## Revisão documental — 19 de outubro de 2026

A Unidade 06 — Sistema Endócrino, seus simuladores, mapa mental e materiais do Tutor EF integram o escopo dos componentes originais já abrangidos por esta licença, ressalvados os direitos de terceiros. A inclusão desses recursos, os ajustes de apresentação e a moeda interativa não mudam as condições de uso educacional.

Esta revisão atualiza a identificação e o escopo documental. Preserva os titulares, as permissões e as restrições existentes. Não substitui nem restringe as licenças próprias de componentes de terceiros.

## Escopo e disponibilidade — 24 de outubro de 2026

A identificação dos componentes originais inclui simuladores endócrinos, mapas, questões, quatro acessos de tutoria, experiências de RA e interfaces de biofeedback respiratório. As entradas educacionais do navegador estão públicas. Artefatos nativos não implicam lançamento em lojas; modelos, bibliotecas e materiais de terceiros mantêm seus créditos e licenças específicos.

Esta revisão documenta o escopo e a disponibilidade atuais; preserva os titulares, as permissões e as restrições existentes, inclusive os direitos e licenças próprios de terceiros. Acesso público não equivale a licença de código aberto.

Inventário de acessos: https://www.drmarionascimento.com.br/#acesso-publico

**English — scope and availability, October 24, 2026:** Original components include endocrine simulators, maps, questions, four tutor entry points, AR experiences and respiratory biofeedback interfaces. Educational browser resources are public; native artifacts do not imply app-store publication. Third-party rights remain unchanged. Existing ownership, grants, restrictions and third-party terms are preserved; public access does not mean open source.
