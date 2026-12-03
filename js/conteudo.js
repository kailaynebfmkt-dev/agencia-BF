// =====================================================================
//  CONTEÚDO EDITÁVEL — troque os textos entre aspas e publique de novo.
//  Tudo que tem XX ou [colchetes] é placeholder: preencha antes de anunciar.
//  Use apenas números, clientes e depoimentos reais.
// =====================================================================

export const contadores = [
  { numero: "+4", rotulo: "anos de mercado" },
  { numero: "+12", rotulo: "milhões de visualizações no orgânico" },
  { numero: "+4.000", rotulo: "clientes atendidos" },
];

// Logo (opcional): salve em img/clientes/ e informe o caminho, ex.: logo: "img/clientes/nome.webp"
export const clientes = [
  { nome: "[Cliente 1]", logo: "" },
  { nome: "[Cliente 2]", logo: "" },
  { nome: "[Cliente 3]", logo: "" },
  { nome: "[Cliente 4]", logo: "" },
  { nome: "[Cliente 5]", logo: "" },
];

// Prints de feedbacks reais. "texto" é o que o leitor de tela fala no lugar da imagem.
// Para depoimento escrito, use { texto: "...", nome: "...", empresa: "..." } sem "print".
export const depoimentos = [
  { print: "img/depoimentos/1.webp", largura: 415, altura: 213, texto: "Muito profissional o serviço de vocês, parabéns" },
  { print: "img/depoimentos/3.webp", largura: 474, altura: 220, texto: "Ameiiiii. Sério mesmo. Arrasaram" },
  { print: "img/depoimentos/4.webp", largura: 426, altura: 144, texto: "Pessoas maravilhosas e profissionais que sabem o que fazem. Estamos muito contentes e satisfeitos" },
  { print: "img/depoimentos/2.webp", largura: 414, altura: 209, texto: "Simm! Ficou incrível. Superou minhas expectativas" },
  { print: "img/depoimentos/6.webp", largura: 651, altura: 171, texto: "Gurias, meu perfil está ficando lindo. Estou amando" },
  { print: "img/depoimentos/7.webp", largura: 280, altura: 72, texto: "Amamos" },
  { print: "img/depoimentos/5.webp", largura: 310, altura: 102, texto: "Tá lindo demais. Amei a rosa também" },
  { print: "img/depoimentos/8.webp", largura: 396, altura: 100, texto: "A melhor dupla" },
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
    // "rolavel" deixa a pessoa rolar a imagem dentro da tela do notebook
    { nome: "Modelo de referência", segmento: "clinica", url: "assets/niveis/essencial-referencia.jpg",
      note: "assets/niveis/essencial-referencia.jpg", celular: "", rolavel: true, legenda: "Modelo de referência · role dentro da tela" },
  ],
  cinematografico: [
    site("giltec", "Giltec Climatização", "servicos", "https://giltec.vercel.app/"),
    site("querencia", "Churrascaria Querência", "restaurante", "https://querencia-churrascaria.vercel.app/"),
    site("johny-burger", "Johny Burger", "restaurante", "https://johny-burguer.vercel.app/"),
    site("braseiro", "Braseiro Hamburgueria", "restaurante", "https://braseiro-burguer.vercel.app/"),
    site("la-bella-donna", "La Bella Donna", "restaurante", "https://labelladonna-pizzaria.vercel.app/"),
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
