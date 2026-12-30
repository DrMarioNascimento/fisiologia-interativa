/* Dados da página inicial — Fisioterapia (usada em fisioterapia/index.html; caminhos relativos a essa pasta). */
window.FI_DADOS = {
 "curso": "fi",
 "cursoNome": "Fisioterapia",
 "tutor": "../tutor-fisio.html",
 "unidades": [
  {
   "id": "celular",
   "num": "01",
   "nome": "Fisiologia celular, transporte de substâncias e potenciais de ação",
   "curto": "Celular",
   "desc": "Membrana plasmática, gradientes eletroquímicos, transporte ativo e geração de sinais elétricos.",
   "cel": "célula com canais e bomba Na⁺/K⁺",
   "mapas": [
    {
     "t": "Organização funcional e membranas",
     "src": "../assets/maps/organizacao-funcional-membranas.webp"
    }
   ],
   "sims": [
    {
     "t": "Osmose e equilíbrio hidroeletrolítico",
     "cat": "Fisiologia celular",
     "obj": "Comparar osmolalidade e tonicidade entre LIC e LEC, a ureia como osmol ineficaz, distúrbios do sódio e da água e os efeitos de NaCl 0,9%, NaCl 3% e SG 5%.",
     "href": "../osmose-equilibrio-hidroeletrolitico.html?percurso=fisioterapia"
    },
    {
     "t": "Homeostase integrada tricompartimentada",
     "cat": "Fisiologia celular",
     "obj": "Relacionar plasma, interstício e célula — osmose, forças de Starling, potencial de membrana e regulação por rim, ADH e sede — nas respostas a sal, água, K⁺, perdas e hemorragia.",
     "href": "../homeostase-integrada-tricompartimental.html?percurso=fisioterapia"
    },
    {
     "t": "Potencial de ação na membrana",
     "cat": "Fisiologia celular",
     "obj": "Acompanhar em sete etapas as mudanças de permeabilidade, os fluxos de Na⁺ e K⁺ e a variação do potencial de membrana.",
     "href": "../potencial-acao-membrana.html?percurso=fisioterapia"
    },
    {
     "t": "Potencial de ação do neurônio",
     "cat": "Fisiologia celular",
     "obj": "Visualizar o impulso nervoso, a membrana ampliada e a abertura sequencial dos canais dependentes de voltagem.",
     "href": "../neuronio-interativo.html?percurso=fisioterapia"
    },
    {
     "t": "Transporte ativo secundário — SGLT",
     "cat": "Transporte",
     "obj": "Relacionar o gradiente de Na⁺, a Na⁺/K⁺ ATPase e o cotransporte de glicose através da membrana.",
     "href": "../transporte-ativo-secundario-sglt.html?percurso=fisioterapia"
    },
    {
     "t": "Potencial de ação cardíaco",
     "cat": "Fisiologia celular",
     "obj": "Reconhecer as fases do potencial de ação do cardiomiócito e relacioná-las aos fluxos iônicos e ao período refratário.",
     "href": "../potencial-acao-cardiaco.html?percurso=fisioterapia"
    }
   ],
   "sala": {
    "nome": "A Célula Sitiada",
    "img": "../assets/salas/celular.webp",
    "grande": "../assets/salas/grande/celular.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/celular?origem=site"
   }
  },
  {
   "id": "muscular",
   "num": "02",
   "nome": "Excitabilidade e Sistema Muscular",
   "curto": "Muscular",
   "desc": "Da excitabilidade e condução à placa motora, ao sarcômero, à força, ao controle motor e aos tipos de contração.",
   "cel": "fibra muscular esquelética",
   "mapas": [
    {
     "t": "Excitabilidade e sistema muscular",
     "src": "../assets/maps/excitabilidade-sistema-muscular.webp"
    }
   ],
   "sims": [
    {
     "t": "Contração muscular esquelética",
     "cat": "Músculo",
     "obj": "Do potencial de ação no sarcolema ao relaxamento pela SERCA: DHPR–RyR1, Ca²⁺ na troponina C, ciclo das pontes cruzadas (Pi e ATP) e sarcômero em escala com zona H e banda I; compara abalo, tétano, rigor e bloqueios.",
     "href": "../contracao-muscular-esqueletica.html?percurso=fisioterapia"
    },
    {
     "t": "Acoplamento excitação–contração",
     "cat": "Placa motora",
     "obj": "Conectar a chegada do impulso nervoso à liberação de Ca²⁺ e à exposição dos sítios de ligação da actina.",
     "href": "../acoplamento-excitacao-contracao.html?percurso=fisioterapia"
    },
    {
     "t": "Contração muscular e sarcômero",
     "cat": "Músculo",
     "obj": "Do músculo aos filamentos em sete etapas: motoneurônio α, ACh na placa motora, túbulos T (DHPR–RyR1), Ca²⁺ na troponina C, pontes cruzadas e relaxamento pela SERCA.",
     "href": "../contracao-muscular-sarcomero.html?percurso=fisioterapia"
    },
    {
     "t": "Contrações musculares interativas",
     "cat": "Músculo",
     "obj": "Comparar contrações estática, dinâmica e isocinética, relacionando carga, movimento e produção de força.",
     "href": "../contracoes-musculares-interativas.html?percurso=fisioterapia"
    },
    {
     "t": "Hill × Isocinético",
     "cat": "Músculo",
     "obj": "Integrar força, velocidade, ativação neural, torque e potência em diferentes condições de contração.",
     "href": "../modelos-hill-isocinetico.html?percurso=fisioterapia"
    },
    {
     "t": "Recrutamento de unidades motoras",
     "cat": "Músculo",
     "obj": "Relacionar recrutamento progressivo, frequência de disparo e tipos de fibras ao desenvolvimento da força muscular.",
     "href": "../recrutamento-unidades-motoras.html?percurso=fisioterapia"
    },
    {
     "t": "Da intenção ao movimento",
     "cat": "Músculo",
     "obj": "Integrar drive motivacional e atenção, giro do cíngulo, relé talâmico, vias motoras, recrutamento, frequência de disparo e acoplamento excitação–contração.",
     "href": "../da-intencao-ao-movimento.html?percurso=fisioterapia",
     "deep": "módulo de aprofundamento",
     "leitura": "../assets/leituras/da-intencao-ao-movimento-guia-visual.pdf?v=20260924"
    }
   ],
   "sala": {
    "nome": "O Músculo em Silêncio",
    "img": "../assets/salas/muscular.webp",
    "grande": "../assets/salas/grande/muscular.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/muscular?origem=site"
   }
  },
  {
   "id": "cardiovascular",
   "num": "03",
   "nome": "Sistema cardiovascular",
   "curto": "Cardiovascular",
   "desc": "Sangue, circulação, hemodinâmica, microcirculação, controle da pressão arterial e adaptações cardiovasculares.",
   "cel": "cardiomiócito",
   "mapas": [
    {
     "t": "Sangue",
     "src": "../assets/maps/cardiovascular-01-sangue.webp"
    },
    {
     "t": "Circulação e hemodinâmica",
     "src": "../assets/maps/cardiovascular-02-circulacao-hemodinamica.webp"
    },
    {
     "t": "Regulação e adaptações",
     "src": "../assets/maps/cardiovascular-03-regulacao-adaptacoes.webp"
    }
   ],
   "sims": [
    {
     "t": "Pressão arterial, DC e RPT",
     "cat": "Cardiovascular",
     "obj": "Relacionar pressão arterial, débito cardíaco, resistência periférica total, PAM e pressão de pulso.",
     "href": "../hemodinamica-pa-dc-rpt.html?percurso=fisioterapia"
    },
    {
     "t": "Retorno venoso",
     "cat": "Cardiovascular",
     "obj": "Compreender como pressão atrial direita, volume, tônus, complacência, resistência e bombas periféricas determinam o retorno venoso.",
     "href": "../retorno-venoso.html?percurso=fisioterapia"
    },
    {
     "t": "Loop cardíaco funcional",
     "cat": "Cardiovascular",
     "obj": "Acompanhar sístole e diástole do ventrículo esquerdo, a abertura e o fechamento das valvas mitral e aórtica e o loop pressão-volume, relacionando FC, pré-carga, contratilidade e pós-carga a VDF, VSF, VS, FE e DC.",
     "href": "../loop-cardiaco-funcional.html?percurso=fisioterapia"
    },
    {
     "t": "Lei de Poiseuille",
     "cat": "Cardiovascular",
     "obj": "Relacionar fluxo, gradiente de pressão, raio, viscosidade e comprimento do vaso.",
     "href": "../lei-de-poiseuille.html?percurso=fisioterapia"
    },
    {
     "t": "Sangue",
     "cat": "Cardiovascular",
     "obj": "Integrar hematopoiese, transporte de oxigênio, viscosidade, débito cardíaco e respostas fisiológicas em cenários clínicos e de exercício.",
     "href": "../sangue.html?percurso=fisioterapia",
     "deep": "módulo de aprofundamento",
     "leitura": "../assets/leituras/Sangue_Guia_Visual_Prof_Mario_Nascimento.pdf?v=20260924"
    }
   ],
   "sala": {
    "nome": "O Desafio da Mudança Postural",
    "img": "../assets/salas/cardiovascular.webp",
    "grande": "../assets/salas/grande/cardiovascular.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/cardiovascular?origem=site"
   }
  },
  {
   "id": "respiratorio",
   "num": "04",
   "nome": "Sistema respiratório",
   "curto": "Respiratório",
   "desc": "Estrutura e mecânica ventilatória, trocas gasosas, controle da ventilação e biofeedback respiratório.",
   "cel": "alvéolo e pneumócitos",
   "mapas": [
    {
     "t": "Estrutura, mecânica e ventilação",
     "src": "../assets/maps/respiratorio-01-estrutura-mecanica-ventilacao.webp"
    },
    {
     "t": "Trocas gasosas e controle",
     "src": "../assets/maps/respiratorio-02-trocas-gasosas-controle.webp"
    },
    {
     "t": "Biofeedback respiratório",
     "src": "../assets/maps/respiratorio-03-biofeedback.webp"
    }
   ],
   "sims": [
    {
     "t": "Mecânica ventilatória",
     "cat": "Respiratório",
     "obj": "Visualizar as relações entre pressão pleural, pressão alveolar, volume, complacência, resistência e ventilação minuto.",
     "href": "../ventilacao-pulmonar.html?percurso=fisioterapia"
    },
    {
     "t": "Biofeedback respiratório — PC",
     "cat": "Respiratório",
     "obj": "Guiar ciclos respiratórios no computador com tempos ajustáveis de inspiração, expiração e pausa, favorecendo percepção e autorregulação.",
     "href": "../biofeedback-respiratorio.html?percurso=fisioterapia"
    },
    {
     "t": "Biofeedback respiratório — Smartphone",
     "cat": "Respiratório",
     "obj": "Guiar ciclos respiratórios em uma interface adaptada ao smartphone, com tempos ajustáveis de inspiração, expiração e pausa.",
     "href": "../biofeedback-respiratorio-smartphone.html?percurso=fisioterapia"
    },
    {
     "t": "Curva de dissociação da hemoglobina",
     "cat": "Respiratório",
     "obj": "Relacionar PO₂, saturação da hemoglobina e deslocamentos da curva provocados por pH, temperatura e 2,3-BPG.",
     "href": "../curva-dissociacao-hemoglobina.html?percurso=fisioterapia"
    },
    {
     "t": "Ventilação Pulmonar Neonatal",
     "cat": "Respiratório",
     "obj": "Relacionar idade gestacional ao nascimento, idade pós-natal, massa corporal e maturidade pulmonar à mecânica ventilatória neonatal.",
     "href": "../ventilacao-pulmonar-neonatal.html?percurso=fisioterapia",
     "deep": "módulo de aprofundamento",
     "leitura": "../assets/leituras/Ventilacao_Pulmonar_Neonatal_Guia_Visual_Prof_Mario_Nascimento.pdf?v=20260924"
    }
   ],
   "sala": {
    "nome": "O Fôlego Perdido",
    "img": "../assets/salas/respiratorio.webp",
    "grande": "../assets/salas/grande/respiratorio.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/respiratorio?origem=site"
   }
  },
  {
   "id": "osteoarticular",
   "num": "05",
   "nome": "Sistema osteoarticular",
   "curto": "Osteoarticular",
   "desc": "Tecido ósseo, cartilagem, remodelação, reparo, regulação mineral e resposta às cargas na reabilitação.",
   "cel": "osteócitos, matriz óssea e articulações",
   "mapas": [],
   "sims": [],
   "pratica": "../tutor-fisio.html?eixo=osteoarticular",
   "sala": {
    "nome": "Reconstruindo o Movimento",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/osteoarticular?origem=site"
   }
  },
  {
   "id": "linfatico",
   "num": "06",
   "nome": "Sistema linfático e equilíbrio dos líquidos",
   "curto": "Linfático",
   "desc": "Linfa, microcirculação, órgãos linfoides, edema, movimento e repercussões funcionais.",
   "cel": "vasos linfáticos, interstício e linfonodos",
   "mapas": [],
   "sims": [
    {
     "t": "Da água à linfa",
     "cat": "Sistema linfático",
     "obj": "Relacione os territórios de drenagem à formação e ao transporte da linfa e investigue como o líquido pode se acumular no tecido.",
     "href": "../da-agua-a-linfa/?percurso=fisioterapia"
    }
   ],
   "pratica": "../tutor-fisio.html?eixo=linfatico",
   "sala": {
    "nome": "O Retorno da Linfa",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/linfatico?origem=site"
   }
  },
  {
   "id": "urinario",
   "num": "07",
   "nome": "Sistema dos líquidos corporais e sistema urinário",
   "curto": "Líquidos e rim",
   "desc": "Compartimentos, osmolaridade, equilíbrio hidroeletrolítico, néfron, formação da urina, pressão, ácido-base e micção.",
   "cel": "compartimentos líquidos, néfron e vias urinárias",
   "mapas": [],
   "sims": [],
   "pratica": "../tutor-fisio.html?eixo=urinario",
   "sala": {
    "nome": "Entre Água e Rim",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/urinario?origem=site"
   }
  },
  {
   "id": "digestorio",
   "num": "08",
   "nome": "Sistema digestório",
   "curto": "Digestório",
   "desc": "Motilidade, secreções, circulação esplâncnica, digestão, absorção, saciedade e repercussões funcionais.",
   "cel": "tubo digestório, fígado e pâncreas",
   "mapas": [],
   "sims": [],
   "pratica": "../tutor-fisio.html?eixo=digestorio",
   "sala": {
    "nome": "Sinais da Digestão",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/digestorio?origem=site"
   }
  },
  {
   "id": "tegumentar",
   "num": "09A",
   "nome": "Sistema tegumentar",
   "curto": "Tegumentar",
   "desc": "Pele, anexos, barreira, sensibilidade, vascularização, cicatrização e reparo.",
   "cel": "Sistema tegumentar",
   "mapas": [],
   "sims": [],
   "pratica": "../tutor-fisio.html?eixo=tegumentar",
   "sala": {
    "nome": "A Barreira em Reparo",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/tegumentar?origem=site"
   }
  },
  {
   "id": "termorregulacao",
   "num": "09B",
   "nome": "Regulação da temperatura corporal",
   "curto": "Temperatura",
   "desc": "Balanço de calor, integração hipotalâmica, exercício, ambiente, febre e hipotermia.",
   "cel": "Regulação da temperatura corporal",
   "mapas": [],
   "sims": [],
   "pratica": "../tutor-fisio.html?eixo=termorregulacao",
   "sala": {
    "nome": "O Equilíbrio do Calor",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/termorregulacao?origem=site"
   }
  },
  {
   "id": "integracao",
   "num": "",
   "nome": "Integração cardiorrespiratória",
   "curto": "Integração",
   "desc": "Respostas integradas do coração, pulmões, circulação e metabolismo em diferentes estados fisiológicos.",
   "cel": "capilar com hemácias",
   "mapas": [
    {
     "t": "Integração cardiorrespiratória",
     "src": "../assets/maps/integracao-cardiorrespiratoria.webp"
    }
   ],
   "sims": [
    {
     "t": "Cardiopulmonar integrado",
     "cat": "Integração",
     "obj": "Relacionar retorno venoso, débito cardíaco, consumo de oxigênio, pressões e saturações em diferentes estados fisiológicos.",
     "href": "../cardiopulmonar-integrado.html?percurso=fisioterapia"
    },
    {
     "t": "Fick integrado",
     "cat": "Integração",
     "obj": "Conectar débito cardíaco, conteúdos arterial e venoso de oxigênio, extração tecidual e consumo de O₂.",
     "href": "../fick-integrado-cardiorrespiratorio.html?percurso=fisioterapia"
    },
    {
     "t": "Consumo de O₂ e diferença a–vO₂",
     "cat": "Integração",
     "obj": "Integrar consumo de oxigênio, débito cardíaco, diferença arteriovenosa e valor relativo por massa corporal.",
     "href": "../consumo-o2-debito-cardiaco-diferenca-av.html?percurso=fisioterapia"
    },
    {
     "t": "Viagem do Oxigênio",
     "cat": "Integração",
     "obj": "Acompanhe o oxigênio do ar aos tecidos, compare repouso e exercício e use as evidências para explicar o consumo de O₂.",
     "icone": "../viagem-o2/assets/icons/o2.svg",
     "href": "../viagem-o2/cabine/?curso=fisioterapia"
    },
    {
     "t": "Sincício · modelo matemático de propagação",
     "cat": "Integração",
     "obj": "Uma célula dispara e passa o sinal às vizinhas. Mude uma coisa por vez e observe o tecido, o órgão e o sistema. Acesso livre.",
     "href": "https://drmarionascimento.github.io/Sincicio/",
     "deep": "aprofundamento teórico"
    },
    {
     "t": "UTI fisiológica",
     "cat": "Integração",
     "obj": "Plantão de 6 horas: regular água, eletrólitos, circulação, ventilação, ácido-base e rim num único paciente. O monitor mostra o estado; o aluno decide.",
     "href": "uti-fisiologica.html?percurso=fisioterapia",
     "deep": "desafio de fechamento"
    }
   ],
   "sala": {
    "nome": "A Marcha do Oxigênio",
    "img": "../assets/salas/sala-base.webp",
    "grande": "../assets/salas/grande/sala-base.webp",
    "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/integracao?origem=site"
   }
  }
 ],
 "operacao": {
  "nome": "Operação Secreta",
  "sub": "Protocolo Eferente · todas as unidades",
  "img": "../assets/salas/sala-base.webp",
  "grande": "../assets/salas/grande/sala-base.webp",
  "href": "https://fisiologia-em-fuga.drmarionascimento.com.br/#/escape/fisio/protocolo-eferente?origem=site"
 },
 "desafio": {
  "unidade": "integracao",
  "nome": "UTI fisiológica",
  "sub": "desafio de fechamento · integração",
  "img": "../assets/salas/uti-fisiologica.webp",
  "grande": "../assets/salas/grande/uti-fisiologica.webp",
  "href": "uti-fisiologica.html?percurso=fisioterapia"
 }
};
