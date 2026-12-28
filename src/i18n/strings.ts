// Textos de interface. Conteúdo de projeto e perfil fica em src/data.

export const strings = {
  // apps
  'app.projects': { pt: 'Projetos', en: 'Projects' },
  'app.about': { pt: 'Sobre', en: 'About' },
  'app.contact': { pt: 'Contato', en: 'Contact' },
  'app.messages': { pt: 'Mensagens', en: 'Messages' },
  'app.notes': { pt: 'Notas', en: 'Notes' },
  'app.trash': { pt: 'Lixeira', en: 'Trash' },
  'app.phone': { pt: 'Telefone', en: 'Phone' },
  'app.behance': { pt: 'Behance', en: 'Behance' },
  'app.linkedin': { pt: 'LinkedIn', en: 'LinkedIn' },
  'app.instagram': { pt: 'Instagram', en: 'Instagram' },

  // barra de menus
  'menu.aboutEric': { pt: 'Sobre o Eric Macintyre', en: 'About Eric Macintyre' },
  'menu.controlCenter': { pt: 'Central de Controle…', en: 'Control Center…' },
  'menu.restart': { pt: 'Reiniciar…', en: 'Restart…' },
  'menu.file': { pt: 'Arquivo', en: 'File' },
  'menu.view': { pt: 'Visualizar', en: 'View' },
  'menu.go': { pt: 'Ir', en: 'Go' },
  'menu.window': { pt: 'Janela', en: 'Window' },
  'menu.help': { pt: 'Ajuda', en: 'Help' },
  'menu.openProjects': { pt: 'Abrir Projetos', en: 'Open Projects' },
  'menu.newMail': { pt: 'Escrever para o Eric', en: 'Write to Eric' },
  'menu.closeWindow': { pt: 'Fechar janela', en: 'Close window' },
  'menu.closeAll': { pt: 'Fechar todas as janelas', en: 'Close all windows' },
  'menu.minimize': { pt: 'Minimizar', en: 'Minimize' },
  'menu.zoom': { pt: 'Zoom', en: 'Zoom' },
  'menu.themeLight': { pt: 'Aparência clara', en: 'Light appearance' },
  'menu.themeDark': { pt: 'Aparência escura', en: 'Dark appearance' },
  'menu.themeAuto': { pt: 'Aparência automática', en: 'Automatic appearance' },
  'menu.search': { pt: 'Buscar…', en: 'Search…' },
  'menu.onBehance': { pt: 'Ver perfil no Behance', en: 'View profile on Behance' },
  'menu.noWindows': { pt: 'Nenhuma janela aberta', en: 'No open windows' },
  'menu.desktop': { pt: 'Mesa', en: 'Desktop' },

  // central de controle
  'cc.title': { pt: 'Central de Controle', en: 'Control Center' },
  'cc.appearance': { pt: 'Aparência', en: 'Appearance' },
  'cc.light': { pt: 'Clara', en: 'Light' },
  'cc.dark': { pt: 'Escura', en: 'Dark' },
  'cc.auto': { pt: 'Auto', en: 'Auto' },
  'cc.language': { pt: 'Idioma', en: 'Language' },
  'cc.wallpaper': { pt: 'Papel de parede', en: 'Wallpaper' },
  'cc.follow': { pt: 'Cor do projeto em foco', en: 'Colour of the focused project' },
  'cc.followHint': {
    pt: 'As linhas do fundo assumem a cor da marca que você está vendo.',
    en: 'The background lines take on the colour of the brand you’re looking at.',
  },

  // spotlight
  'spot.placeholder': { pt: 'Buscar projetos, contatos, ações', en: 'Search projects, contacts, actions' },
  'spot.label': { pt: 'Buscar', en: 'Search' },
  'spot.projects': { pt: 'Projetos', en: 'Projects' },
  'spot.apps': { pt: 'Apps', en: 'Apps' },
  'spot.actions': { pt: 'Ações', en: 'Actions' },
  'spot.links': { pt: 'Links', en: 'Links' },
  'spot.empty': { pt: 'Nada com “{q}”. Tente “kozok”, “e-mail” ou “tema”.', en: 'Nothing for “{q}”. Try “kozok”, “email” or “theme”.' },
  'spot.copyEmail': { pt: 'Copiar e-mail do Eric', en: 'Copy Eric’s email' },
  'spot.toggleTheme': { pt: 'Alternar tema claro/escuro', en: 'Toggle light/dark theme' },
  'spot.switchLang': { pt: 'Mudar para inglês', en: 'Switch to Portuguese' },

  // desktop
  'desk.label': { pt: 'Mesa do Eric', en: 'Eric’s desktop' },
  'desk.openHint': { pt: 'Clique duas vezes para abrir', en: 'Double-click to open' },
  'desk.changeWallpaper': { pt: 'Mudar cor do papel de parede', en: 'Change wallpaper colour' },
  'desk.useFollow': { pt: 'Seguir projeto em foco', en: 'Follow focused project' },

  // widget
  'widget.available': { pt: 'Disponível para freelance e tempo integral', en: 'Available for freelance and full-time' },
  'widget.seeWork': { pt: 'Ver projetos', en: 'See work' },
  'widget.talk': { pt: 'Falar comigo', en: 'Get in touch' },
  'widget.latest': { pt: 'Mais recente', en: 'Latest' },

  // janela
  'win.close': { pt: 'Fechar', en: 'Close' },
  'win.minimize': { pt: 'Minimizar', en: 'Minimize' },
  'win.zoom': { pt: 'Ampliar', en: 'Zoom' },
  'win.restore': { pt: 'Restaurar', en: 'Restore' },

  // finder
  'finder.all': { pt: 'Todos os projetos', en: 'All projects' },
  'finder.favourites': { pt: 'Favoritos', en: 'Favourites' },
  'finder.fields': { pt: 'Campos', en: 'Fields' },
  'finder.tools': { pt: 'Ferramentas', en: 'Tools' },
  'finder.items': { pt: '{n} itens', en: '{n} items' },
  'finder.item': { pt: '1 item', en: '1 item' },
  'finder.grid': { pt: 'Ícones', en: 'Icons' },
  'finder.list': { pt: 'Lista', en: 'List' },
  'finder.name': { pt: 'Nome', en: 'Name' },
  'finder.date': { pt: 'Publicado', en: 'Published' },
  'finder.kind': { pt: 'Tipo', en: 'Kind' },
  'finder.hint': { pt: 'Espaço para pré-visualizar', en: 'Space to preview' },
  'finder.open': { pt: 'Abrir', en: 'Open' },
  'finder.quicklook': { pt: 'Pré-visualização de {name}', en: '{name} preview' },

  'meta.description': {
    pt: 'Portfólio de Eric Macintyre, Product Designer. Fluxos conversacionais, produto digital, identidade visual e embalagem — num Mac que você pode abrir.',
    en: 'Portfolio of Eric Macintyre, Product Designer. Conversational flows, digital product, visual identity and packaging — on a Mac you can open.',
  },

  // case
  'case.interactive': { pt: 'Protótipo interativo', en: 'Interactive prototype' },
  'case.try': { pt: 'Testar o fluxo', en: 'Try the flow' },
  'case.details': { pt: 'Ver detalhes do projeto', en: 'See project details' },
  'case.interactiveTag': { pt: 'Interativo', en: 'Interactive' },
  'case.client': { pt: 'Segmento', en: 'Sector' },
  'case.year': { pt: 'Publicado', en: 'Published' },
  'case.tools': { pt: 'Ferramentas', en: 'Tools' },
  'case.fields': { pt: 'Campos', en: 'Fields' },
  'case.before': { pt: 'Antes', en: 'Before' },
  'case.after': { pt: 'Depois', en: 'After' },
  'case.compare': { pt: 'Arraste para comparar antes e depois', en: 'Drag to compare before and after' },
  'case.compareLabel': { pt: 'Comparar antes e depois', en: 'Compare before and after' },
  'case.colours': { pt: 'Cores.', en: 'Colours.' },
  'case.applications': { pt: 'Aplicações.', en: 'Applications.' },
  'case.copyHex': { pt: 'Copiar {hex}', en: 'Copy {hex}' },
  'case.copied': { pt: '{hex} copiado', en: '{hex} copied' },
  'case.behance': { pt: 'Ver no Behance', en: 'View on Behance' },
  'case.linkedin': { pt: 'Ver no LinkedIn', en: 'View on LinkedIn' },
  'case.next': { pt: 'Próximo projeto', en: 'Next project' },
  'case.prev': { pt: 'Projeto anterior', en: 'Previous project' },
  'case.prevImage': { pt: 'Imagem anterior', en: 'Previous image' },
  'case.nextImage': { pt: 'Próxima imagem', en: 'Next image' },
  'case.zoom': { pt: 'Ampliar imagem', en: 'Enlarge image' },
  'case.closeImage': { pt: 'Fechar imagem', en: 'Close image' },
  'case.imageOf': { pt: '{i} de {n}', en: '{i} of {n}' },

  // sobre
  'about.profile': { pt: 'Perfil', en: 'Profile' },
  'about.open': { pt: 'Aberto a', en: 'Open to' },
  'about.education': { pt: 'Formação', en: 'Education' },
  'about.tools': { pt: 'Ferramentas', en: 'Tools' },
  'about.does': { pt: 'Especialidades', en: 'Skills' },
  'about.since': { pt: 'No Behance desde', en: 'On Behance since' },
  'about.lead': {
    pt: 'Desenho produtos digitais e marcas que funcionam na vida de clientes reais.',
    en: 'I design digital products and brands that work for real customers.',
  },
  'about.p1': {
    pt: 'Sou Product Designer e já fiz diversos projetos para a XP Investimentos: jornadas, interfaces e fluxos conversacionais no WhatsApp, do problema à entrega para o time de desenvolvimento.',
    en: 'I’m a Product Designer and have worked on a wide range of projects for XP Investimentos: journeys, interfaces and conversational flows on WhatsApp, from the problem to developer handoff.',
  },
  'about.p2': {
    pt: 'Também crio identidades visuais e embalagens. Para o seu projeto, isso significa uma pessoa só cuidando da marca e do produto, com o mesmo critério nos dois.',
    en: 'I also create visual identities and packaging. For your project, that means one person looking after both brand and product, with the same standard for each.',
  },
  'about.p3': {
    pt: 'Tem um projeto em mente? Me conte o que precisa resolver.',
    en: 'Have a project in mind? Tell me what you need to solve.',
  },
  'about.stat1': { pt: '+3 milhões', en: '3 million+' },
  'about.stat1Label': { pt: 'Clientes impactados pelos meus projetos', en: 'Customers reached by my projects' },
  'about.projects': { pt: 'Ver projetos', en: 'See projects' },
  'about.contact': { pt: 'Conversar sobre um projeto', en: 'Discuss a project' },

  // contato
  'contact.to': { pt: 'Para', en: 'To' },
  'contact.subject': { pt: 'Assunto', en: 'Subject' },
  'contact.subjectValue': { pt: 'Novo projeto', en: 'New project' },
  'contact.title': { pt: 'Vamos conversar.', en: 'Let’s talk.' },
  'contact.lead': {
    pt: 'Conte o que você precisa resolver. Escolha um assunto ou escreva do seu jeito.',
    en: 'Tell me what you need to solve. Pick a subject or write your own.',
  },
  'contact.topics': { pt: 'Assuntos', en: 'Subjects' },
  'contact.topic1': { pt: 'Produto digital', en: 'Digital product' },
  'contact.topic2': { pt: 'Identidade visual', en: 'Visual identity' },
  'contact.topic3': { pt: 'Vaga de trabalho', en: 'Job opening' },
  'contact.viaWhatsapp': { pt: 'Chamar no WhatsApp', en: 'Message on WhatsApp' },
  'contact.body': {
    pt: 'Oi, Eric! Vi seu portfólio e queria conversar sobre…',
    en: 'Hi Eric! I saw your portfolio and would like to talk about…',
  },
  'contact.send': { pt: 'Escrever e-mail', en: 'Write email' },
  'contact.copy': { pt: 'Copiar e-mail', en: 'Copy email' },
  'contact.copied': { pt: 'E-mail copiado', en: 'Email copied' },
  'contact.whatsapp': { pt: 'WhatsApp', en: 'WhatsApp' },
  'contact.call': { pt: 'Ligar', en: 'Call' },
  'contact.vcard': { pt: 'Salvar contato (.vcf)', en: 'Save contact (.vcf)' },
  'contact.elsewhere': { pt: 'Também em', en: 'Also on' },

  // mensagens
  'msg.from': { pt: 'Comentário no Behance · {project}', en: 'Behance comment · {project}' },
  'msg.translation': { pt: 'Comentário original em português', en: 'Translated from Portuguese' },
  'msg.see': { pt: 'Abrir {project}', en: 'Open {project}' },
  'msg.inbox': { pt: 'Conversas', en: 'Conversations' },
  'msg.title': { pt: 'O que dizem.', en: 'What people say.' },
  'msg.lead': { pt: 'Comentários deixados nos meus projetos no Behance.', en: 'Comments left on my Behance projects.' },

  // notas
  'notes.title': { pt: 'Como eu trabalho.', en: 'How I work.' },
  'notes.folder': { pt: 'Notas do Eric', en: 'Eric’s notes' },

  // lixeira
  'trash.title': { pt: 'Identidades aposentadas.', en: 'Retired identities.' },
  'trash.hint': {
    pt: 'O que ficou para trás em cada redesign. Não dá para esvaziar.',
    en: 'What each redesign left behind. It can’t be emptied.',
  },
  'trash.was': { pt: 'Antes de {name}', en: 'Before {name}' },
  'trash.empty': { pt: 'Esvaziar', en: 'Empty' },
  'trash.nope': { pt: 'Melhor guardar. É a prova do antes.', en: 'Better keep them. They’re the proof of the before.' },

  // mobile
  'mobile.home': { pt: 'Início', en: 'Home' },
  'mobile.back': { pt: 'Voltar', en: 'Back' },
  'mobile.social': { pt: 'Redes', en: 'Social' },
  'mobile.closeFolder': { pt: 'Fechar pasta', en: 'Close folder' },

  // boot
  'boot.label': { pt: 'Iniciando o Mac do Eric', en: 'Starting Eric’s Mac' },
  'boot.skip': { pt: 'Pular', en: 'Skip' },

  'skip': { pt: 'Pular para os projetos', en: 'Skip to projects' },
} as const

export type StringKey = keyof typeof strings
