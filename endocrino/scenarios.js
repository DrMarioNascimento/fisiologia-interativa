


                        
            
              
              
                     
                         
                                
 

import { scenarioState, HHT_INPUTS } from './thyroid-model.js?v=20261222-fidelidade';
const chronicThyroid = scenarioState({ params: { thyroidFn: 0.15 }, established: true });
const chronicPatch = { thyroid: chronicThyroid, trh: chronicThyroid.trh, tsh: chronicThyroid.tsh, t4: chronicThyroid.t4, t3: chronicThyroid.t3, goiter: 0.15 * chronicThyroid.growth };
export const SCENARIOS             = [
  {
    id: 'normal',
    name: 'Fisiologia normal',
    axis: 'tireoide',
    description: 'Todos os eixos em equilíbrio, com retroalimentação negativa intacta.',
    params: {},
  },
  {
    id: 'hashimoto',
    name: 'Hashimoto (hipotireoidismo primário)',
    axis: 'tireoide',
    description: 'Perda crônica de capacidade funcional, com reservas proporcionais e 720 dias de estabilização matemática antes do dia zero. Representa a consequência funcional, sem simular anticorpos ou progressão autoimune.',
    params: { thyroidFn: 0.15 },
    statePatch: chronicPatch,
  },
  {
    id: 'hashimoto-levo',
    name: 'Hashimoto + levotiroxina',
    axis: 'tireoide',
    description: 'A entrada de T4 pode recuperar o sinal hormonal e reduzir TSH ao longo dos dias; o resultado depende dos parâmetros, sem equivalência de dose clínica.',
    params: { thyroidFn: 0.15, levothyroxine: 0.9 },
    statePatch: chronicPatch,
  },
  {
    id: 'graves',
    name: 'Doença de Graves',
    axis: 'tireoide',
    description: 'Anticorpos estimulantes ativam o receptor de TSH. O estímulo inicial de 2,5 unidades equivale a 250% no módulo de aprofundamento.',
    params: { trab: HHT_INPUTS.stimulatingTRAb },
  },
  {
    id: 'graves-mmi',
    name: 'Graves + metimazol',
    axis: 'tireoide',
    description: 'O metimazol inibe a tireoperoxidase (TPO), reduzindo a síntese hormonal.',
    params: { trab: HHT_INPUTS.stimulatingTRAb, methimazole: 0.6 },
  },
  {
    id: 'iodo',
    name: 'Deficiência de iodo',
    axis: 'tireoide',
    description: 'Sem iodo, a síntese cai, o TSH sobe e a glândula cresce (bócio).',
    params: { iodine: 0.08 },
  },
  {
    id: 'levo-excesso',
    name: 'Tireotoxicose factícia',
    axis: 'tireoide',
    description: 'O aporte externo de T4 equivale a 200% da entrada basal. O aumento dos hormônios circulantes reduz o TRH, o TSH e a secreção tireoidiana.',
    params: { levothyroxine: HHT_INPUTS.excessT4 },
  },
  {
    id: 'central',
    name: 'Hipotireoidismo central',
    axis: 'tireoide',
    description: 'A função dos tireotrofos cai para 5% no início do experimento. O T4 diminui sem uma elevação compensatória adequada do TSH.',
    params: { thyrotropeFn: HHT_INPUTS.thyrotropeFunction },
  },
  {
    id: 'eutireoidiano-doente',
    name: 'Eutireoidiano doente',
    axis: 'tireoide',
    description: 'Doença grave reduz a desiodação periférica de T4 em T3 e o TRH.',
    params: { deiodinase: 0.4, trhDrive: 0.7 },
  },
  {
    id: 'frio',
    name: 'Exposição ao frio',
    axis: 'tireoide',
    description: 'O frio aumenta o TRH hipotalâmico e a termogênese.',
    params: { trhDrive: 2 },
  },
  {
    id: 'addison',
    name: 'Doença de Addison',
    axis: 'adrenal',
    description: 'Destruição do córtex adrenal: cortisol baixo, ACTH muito alto.',
    params: { adrenalFn: 0.08 },
  },
  {
    id: 'cushing-exo',
    name: 'Cushing iatrogênico',
    axis: 'adrenal',
    description: 'Glicocorticoide exógeno suprime CRH/ACTH e atrofia as adrenais.',
    params: { exoGlucocorticoid: 2.5 },
  },
  {
    id: 'retirada-gc',
    name: 'Retirada abrupta de corticoide',
    axis: 'adrenal',
    description: 'Após uso prolongado, as adrenais atrofiadas demoram semanas para recuperar.',
    params: {},
    statePatch: { adrenalMass: 0.2, cortisolEndo: 0.1, acth: 0.2, crh: 0.4 },
  },
  {
    id: 'acth-ectopico',
    name: 'ACTH ectópico',
    axis: 'adrenal',
    description: 'Tumor (ex.: pulmonar) secreta ACTH sem retroalimentação.',
    params: { ectopicActh: 5 },
  },
  {
    id: 'estresse',
    name: 'Estresse agudo',
    axis: 'adrenal',
    description: 'Estresse físico ou emocional aumenta o CRH e redefine o set point.',
    params: { stress: 2.5 },
  },
  {
    id: 'hipogonadismo-primario',
    name: 'Hipogonadismo primário',
    axis: 'gonadas',
    description: 'Falência testicular: testosterona e inibina baixas, LH e FSH altos.',
    params: { testicularFn: 0.15 },
  },
  {
    id: 'anabolizante',
    name: 'Esteroides anabolizantes',
    axis: 'gonadas',
    description: 'Androgênio exógeno suprime GnRH, LH e FSH e atrofia os testículos.',
    params: { exoTestosterone: 2.5 },
  },
  {
    id: 'agonista-gnrh',
    name: 'Agonista contínuo de GnRH',
    axis: 'gonadas',
    description: 'Pico inicial (flare) seguido de dessensibilização dos receptores.',
    params: { gnrhAgonist: 1 },
  },
  {
    id: 'kallmann',
    name: 'Síndrome de Kallmann',
    axis: 'gonadas',
    description: 'Ausência de neurônios de GnRH: hipogonadismo hipogonadotrófico.',
    params: { gnrhDrive: 0.01 },
  },
  {
    id: 'acromegalia',
    name: 'Acromegalia',
    axis: 'gh',
    description: 'Adenoma somatotrófico secreta GH autonomamente; IGF-1 elevado.',
    params: { ghTumor: 8 },
  },
  {
    id: 'deficiencia-gh',
    name: 'Deficiência de GH',
    axis: 'gh',
    description: 'Falha dos somatotrofos: GH e IGF-1 baixos.',
    params: { somatotropeFn: 0.08 },
  },
  {
    id: 'laron',
    name: 'Resistência ao GH (Laron)',
    axis: 'gh',
    description: 'Defeito do receptor hepático: IGF-1 baixo apesar de GH alto.',
    params: { liverIgf: 0.25 },
  },
  {
    id: 'prolactinoma',
    name: 'Prolactinoma',
    axis: 'prolactina',
    description: 'Adenoma lactotrófico: PRL alta inibe GnRH (hipogonadismo).',
    params: { prolactinoma: 10 },
  },
  {
    id: 'antipsicotico',
    name: 'Antipsicótico (bloqueio D2)',
    axis: 'prolactina',
    description: 'Bloqueio do receptor D2 remove a inibição dopaminérgica.',
    params: { d2Blockade: 0.85 },
  },
  {
    id: 'lactacao',
    name: 'Lactação (sucção)',
    axis: 'prolactina',
    description: 'A sucção estimula prolactina (produção) e ocitocina (ejeção).',
    params: { suckling: 0.9 },
  },
  {
    id: 'haste',
    name: 'Secção da haste hipofisária',
    axis: 'prolactina',
    description: 'Sem sinais portais: PRL sobe, demais hormônios caem, pode haver DI.',
    params: { stalk: 0.05 },
  },
  {
    id: 'sheehan',
    name: 'Síndrome de Sheehan',
    axis: 'prolactina',
    description: 'Necrose hipofisária pós-parto: pan-hipopituitarismo anterior.',
    params: { adenoFn: 0.12 },
  },
  {
    id: 'di-central',
    name: 'Diabetes insípido central',
    axis: 'neuro',
    description: 'Deficiência de ADH: poliúria com urina diluída, sede compensatória.',
    params: { magnocellularFn: 0.04 },
  },
  {
    id: 'di-restricao',
    name: 'DI central + acesso restrito à água',
    axis: 'neuro',
    description: 'Acesso restrito limita a ingestão compensatória e favorece hipernatremia; não representa ausência total de água.',
    params: { magnocellularFn: 0.04, waterAccess: 0.25 },
  },
  {
    id: 'di-nefrogenico',
    name: 'Diabetes insípido nefrogênico',
    axis: 'neuro',
    description: 'ADH alto, mas o rim não responde (receptor V2/aquaporina-2).',
    params: { renalAdhSensitivity: 0.04 },
  },
  {
    id: 'siadh',
    name: 'SIADH',
    axis: 'neuro',
    description: 'ADH inapropriado: retenção de água livre e hiponatremia.',
    params: { ectopicAdh: 12 },
  },
  {
    id: 'hemorragia',
    name: 'Hipovolemia sustentada (estímulo de volume)',
    axis: 'neuro',
    description: 'Volume efetivo imposto em 78% estimula ADH. O modelo não retira sangue nem simula a recuperação do volume sanguíneo.',
    params: { bloodVolume: 0.78 },
  },
  {
    id: 'polidipsia',
    name: 'Polidipsia primária',
    axis: 'neuro',
    description: 'Ingestão excessiva dilui o plasma e suprime o ADH.',
    params: { waterAccess: 3 },
  },
  {
    id: 'parto',
    name: 'Trabalho de parto',
    axis: 'neuro',
    description: 'Retroalimentação positiva: estiramento cervical → ocitocina → contração.',
    params: { labor: 0.9 },
  },
]


