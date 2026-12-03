// =====================================================================
//  CONTEÚDO EDITÁVEL — troque os textos entre aspas e publique de novo.
//  Tudo que tem XX ou [colchetes] é placeholder: preencha antes de anunciar.
//  Use apenas números, clientes e depoimentos reais.
// =====================================================================

export const contadores = [
  { numero: "+4", rotulo: "anos de mercado" },
  { numero: "+XX", rotulo: "milhões de visualizações no orgânico" },
  { numero: "+XX", rotulo: "marcas atendidas" },
];

// Logo (opcional): salve em img/clientes/ e informe o caminho, ex.: logo: "img/clientes/nome.webp"
export const clientes = [
  { nome: "[Cliente 1]", logo: "" },
  { nome: "[Cliente 2]", logo: "" },
  { nome: "[Cliente 3]", logo: "" },
  { nome: "[Cliente 4]", logo: "" },
  { nome: "[Cliente 5]", logo: "" },
];

export const depoimentos = [
  { texto: "[Depoimento curto de um cliente]", nome: "[Nome]", empresa: "[Empresa]" },
  { texto: "[Depoimento curto de um cliente]", nome: "[Nome]", empresa: "[Empresa]" },
  { texto: "[Depoimento curto de um cliente]", nome: "[Nome]", empresa: "[Empresa]" },
];

// ---------------------------------------------------------------------
//  EXEMPLOS DOS 3 FORMATOS
//  segmento "clinica" e "imobiliaria" aparecem primeiro, automaticamente.
//  note    = imagem deitada (16:10)   celular = imagem em pé   video = opcional
//  url     = abre no botão "Abrir exemplo" (vazio esconde o botão)
//  Para o Site Essencial, adicione um objeto igual aos de baixo.
// ---------------------------------------------------------------------
const site = (id, nome, segmento, url) => ({
  nome, segmento, url,
  note: `assets/portfolio/${id}.webp`,
  video: `assets/portfolio/${id}.mp4`,
  celular: `assets/mockup/${id}-celular.webp`,
});

export const exemplos = {
  essencial: [
    // { nome: "Clínica Exemplo", segmento: "clinica", url: "https://...", note: "assets/mockup/clinica-note.webp", celular: "assets/mockup/clinica-celular.webp" },
  ],
  cinematografico: [
    site("giltec", "Giltec Climatização", "servicos", "https://giltec.vercel.app/"),
    site("querencia", "Churrascaria Querência", "restaurante", "https://querencia-churrascaria.vercel.app/"),
    site("braseiro", "Braseiro Hamburgueria", "restaurante", "https://braseiro-burguer.vercel.app/"),
    site("la-bella-donna", "La Bella Donna", "restaurante", "https://labelladonna-pizzaria.vercel.app/"),
    site("johny-burger", "Johny Burger", "restaurante", "https://johny-burguer.vercel.app/"),
  ],
  sistema: [
    { nome: "Família Zanatta · Carta digital", segmento: "restaurante", url: "https://cartafamiliazanatta.vercel.app/",
      note: "assets/mockup/familia-zanatta-note.webp", celular: "assets/mockup/familia-zanatta-celular.webp" },
    { nome: "Portal BF", segmento: "sistema", url: "",
      note: "assets/niveis/portal-bf-poster.webp", video: "assets/niveis/portal-bf.mp4", celular: "" },
  ],
};

export const faq = [
  { p: "Quanto tempo leva para a Prévia ficar pronta?", r: "[Informe o prazo da Prévia, em dias úteis.]" },
  { p: "A Prévia tem algum custo ou compromisso?", r: "Não há custo para ver a Prévia: você conhece o site antes de pagar qualquer coisa. [Confirme se é também sem compromisso de fechar.]" },
  { p: "Quanto tempo leva para o site ficar pronto?", r: "[Informe o prazo médio de cada formato.]" },
  { p: "Em quantas vezes posso parcelar?", r: "O parcelamento é direto com a agência, em até [XX] vezes. As condições são combinadas na reunião." },
  { p: "Tem mensalidade? (domínio, hospedagem, manutenção)", r: "[Explique o que é pago uma vez, o que é anual ou mensal.]" },
  { p: "Quem faz os textos e as fotos?", r: "Nós. Os textos são escritos pela nossa equipe de conteúdo, e se você não tiver fotos e vídeos à altura da sua marca, nós produzimos." },
  { p: "Vocês só fazem sites?", r: "Não. Somos uma agência de marketing completa: produção de conteúdo, gestão de redes sociais, estratégia e sites. Seu site pode nascer junto com toda a comunicação da marca." },
  { p: "Atendem fora de Tramandaí?", r: "Sim. Atendemos presencialmente no Litoral Norte e online em qualquer cidade." },
  { p: "Consigo alterar o site depois?", r: "[Explique como funcionam as alterações depois da entrega e se há custo.]" },
];
