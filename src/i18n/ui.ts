export const languages = { pt: 'PT', en: 'EN' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'pt';

/** Textos de interface. Conteúdo longo (projetos) fica em src/content. */
export const ui = {
  pt: {
    'meta.title': 'Gabriel Somariva — Desenvolvedor Full Stack',
    'meta.description':
      'Portfólio de Gabriel Somariva: sistemas web, aplicativos Android, automação e IA.',
    'skip': 'Pular para o conteúdo',
    'nav.projects': 'Projetos',
    'nav.about': 'Sobre',
    'nav.studio': 'Estúdio',
    'nav.contact': 'Contato',
    'nav.menu': 'Menu',
    'nav.close': 'Fechar',
    'nav.lang': 'Idioma',

    'hero.eyebrow': 'Desenvolvedor full stack · Cofundador da Small Valley',
    'hero.line1': 'Ideias viram',
    'hero.line2': 'sistemas reais.',
    'hero.lead':
      'Desenvolvo sistemas web, aplicativos Android e automações com IA, com segurança e arquitetura planejadas para ambientes de produção.',
    'hero.cta.primary': 'Ver projetos',
    'hero.cta.secondary': 'Conversar',
    'hero.motto': 'Aprender. Construir. Melhorar. Repetir.',
    'intro.steps': 'ideia|rascunho|código|sistema real',

    'proof.label': 'Em números',

    'projects.title': 'Projetos',
    'projects.index': 'Índice de projetos',
    'projects.open': 'Ler estudo de caso',
    'projects.stack': 'Stack',
    'projects.infra': 'Infra',
    'projects.focus': 'Foco',
    'projects.selected': 'Em foco',
    'projects.more': 'Outros projetos',

    'process.label': 'Como eu trabalho',
    'process.title': 'Meu processo de desenvolvimento',
    'process.step': 'Etapa',
    'process.nav': 'Ir para a etapa',

    'about.label': 'Sobre',
    'about.title': 'Desenvolvedor full stack, graduando em Ciência da Computação.',
    'about.p1':
      'Sou <mark style="background-color: black;">Gabriel Somariva</mark>. Desenvolvo sistemas web, APIs, aplicativos Android e automações, com foco em problemas reais e soluções para uso em produção.',
    'about.p2':
      'Também sou professor de Educação Digital na rede pública, onde ensino lógica de programação para crianças. Essa experiência me ajuda a explicar temas técnicos com clareza, inclusive para clientes.',
    'about.timeline': 'Trajetória',
    'about.cv': 'Baixar currículo (PDF)',

    'studio.label': 'Estúdio',
    'studio.title': 'Small Valley Development',
    'studio.p':
      'Estúdio que cofundei para desenvolver sistemas sob medida, com atuação em arquitetura de software, banco de dados, infraestrutura em Docker e segurança.',
    'studio.services': 'O que entregamos',
    'studio.link': 'Conhecer o estúdio',

    'tech.label': 'Tecnologias',

    'contact.label': 'Contato',
    'contact.title': 'Vamos construir algo.',
    'contact.lead': 'Tem um projeto, uma vaga ou uma ideia? Respondo em até dois dias úteis.',
    'contact.copy': 'Copiar e-mail',
    'contact.copied': 'E-mail copiado',
    'contact.write': 'Enviar e-mail',

    'footer.built': 'Feito com Astro. Código aberto no GitHub.',
    'footer.top': 'Voltar ao topo',

    'case.back': 'Todos os projetos',
    'case.role': 'Papel',
    'case.year': 'Ano',
    'case.status': 'Status',
    'case.links': 'Links',
    'case.repo': 'Repositório',
    'case.demo': 'Demonstração',
    'case.next': 'Próximo projeto',
    'case.results': 'Resultados',
    'case.sheet': 'Ficha técnica',

    '404.title': 'Página não encontrada.',
    '404.back': 'Voltar para o início',
  },
  en: {
    'meta.title': 'Gabriel Somariva — Full Stack Developer',
    'meta.description':
      'Portfolio of Gabriel Somariva: web systems, Android apps, automation and AI.',
    'skip': 'Skip to content',
    'nav.projects': 'Work',
    'nav.about': 'About',
    'nav.studio': 'Studio',
    'nav.contact': 'Contact',
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'nav.lang': 'Language',

    'hero.eyebrow': 'Full stack developer · Co-founder of Small Valley',
    'hero.line1': 'Ideas become',
    'hero.line2': 'real systems.',
    'hero.lead':
      'I develop web systems, Android apps and AI automations, with security and architecture planned for production environments.',
    'hero.cta.primary': 'See projects',
    'hero.cta.secondary': 'Get in touch',
    'hero.motto': 'Learn. Build. Improve. Repeat.',
    'intro.steps': 'idea|sketch|code|real system',

    'proof.label': 'By the numbers',

    'projects.title': 'Work',
    'projects.index': 'Project index',
    'projects.open': 'Read case study',
    'projects.stack': 'Stack',
    'projects.infra': 'Infra',
    'projects.focus': 'Focus',
    'projects.selected': 'In focus',
    'projects.more': 'More work',

    'process.label': 'How I work',
    'process.title': 'My development process',
    'process.step': 'Step',
    'process.nav': 'Jump to step',

    'about.label': 'About',
    'about.title': 'Full stack developer, Computer Science undergraduate.',
    'about.p1':
      "I'm <mark style='background-color: black;'>Gabriel Somariva</mark>. I develop web systems, APIs, Android apps and automations, with a focus on real problems and solutions for production use.",
    'about.p2':
      'I also teach Digital Education in public schools, where I teach programming logic to children. This experience helps me explain technical topics clearly, including to clients.',
    'about.timeline': 'Timeline',
    'about.cv': 'Download résumé (PDF)',

    'studio.label': 'Studio',
    'studio.title': 'Small Valley Development',
    'studio.p':
      'A studio I co-founded to develop custom systems, covering software architecture, databases, Docker infrastructure and security.',
    'studio.services': 'What we deliver',
    'studio.link': 'Visit the studio',

    'tech.label': 'Technologies',

    'contact.label': 'Contact',
    'contact.title': "Let's build something.",
    'contact.lead': 'Have a project, a role or an idea? I reply within two business days.',
    'contact.copy': 'Copy email',
    'contact.copied': 'Email copied',
    'contact.write': 'Send email',

    'footer.built': 'Built with Astro. Open source on GitHub.',
    'footer.top': 'Back to top',

    'case.back': 'All projects',
    'case.role': 'Role',
    'case.year': 'Year',
    'case.status': 'Status',
    'case.links': 'Links',
    'case.repo': 'Repository',
    'case.demo': 'Live demo',
    'case.next': 'Next project',
    'case.results': 'Results',
    'case.sheet': 'Project details',

    '404.title': 'Page not found.',
    '404.back': 'Back to home',
  },
} as const;

export type UIKey = keyof (typeof ui)['pt'];
