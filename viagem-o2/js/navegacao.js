const app = new URL('../', import.meta.url);
const curso = new URLSearchParams(location.search).get('curso') === 'fisioterapia'
  ? 'fisioterapia'
  : 'educacao-fisica';

export function linkDaViagem(path = '') {
  const url = new URL(path, app);
  url.searchParams.set('curso', curso);
  return url.pathname + url.search;
}

const integracao = new URL(curso === 'fisioterapia' ? '../fisioterapia/#u-integracao' : '../#u-integracao', app);
for (const link of document.querySelectorAll('[data-voltar-integracao]')) {
  link.href = integracao.pathname + integracao.hash;
}
for (const link of document.querySelectorAll('[data-link-viagem]')) {
  link.href = linkDaViagem(link.dataset.linkViagem);
}
