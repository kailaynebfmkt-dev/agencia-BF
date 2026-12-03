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
  { p: "Quanto tempo leva para a Prévia ficar pronta?", r: "A Prévia fica pronta em cerca de 3 dias." },
  { p: "A Prévia tem algum custo ou compromisso?", r: "A Prévia não tem nenhum custo. Você vê como o site vai ficar antes de pagar qualquer coisa." },
  { p: "Quanto tempo leva para o site ficar pronto?", r: "O site fica pronto em 10 dias." },
  { p: "Em quantas vezes posso parcelar?", r: "O parcelamento é negociado direto com a agência, da forma que ficar melhor para os dois lados." },
  { p: "Tem mensalidade? (domínio, hospedagem, manutenção)", r: "Sim. A mensalidade varia de acordo com o nível do site." },
  { p: "Quem faz os textos e as fotos?", r: "Os textos são escritos pela nossa equipe de conteúdo. Para as fotos, você pode enviar as suas ou, por um custo pequeno, a agência produz para você." },
  { p: "Vocês só fazem sites?", r: "Não. Somos uma agência de marketing completa e especialista em orgânico: produção de conteúdo, gestão de redes sociais, estratégia e sites. Seu site pode nascer junto com toda a comunicação da marca." },
  { p: "Atendem fora de Tramandaí?", r: "Sim. Atendemos todas as cidades: presencialmente no Litoral Norte e online nas demais." },
  { p: "Consigo alterar o site depois?", r: "Sim, consegue. Se a alteração pedir fotos novas, você pode enviar as suas ou, por um custo pequeno, a agência produz para você." },
];
