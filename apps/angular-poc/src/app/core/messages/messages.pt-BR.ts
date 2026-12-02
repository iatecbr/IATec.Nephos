import type { Messages } from './messages';

/** The dictionary in Portuguese (P146). It is the only file of the application with words of the interface. */
export const messagesPtBr: Messages = {
  app: {
    name: 'Nephos',
  },
  navigation: {
    mainMenu: 'Menu principal',
    home: 'Início',
    dashboard: 'Painel',
    orders: 'Pedidos',
    settings: 'Configurações',
    collapse: 'Recolher menu',
    expand: 'Expandir menu',
    closeMenu: 'Fechar menu',
  },
  header: {
    openMenu: 'Abrir menu',
    openCommand: 'Buscar comandos',
    userMenu: 'Menu do usuário',
  },
  breadcrumb: {
    label: 'Trilha de navegação',
    ellipsis: 'Mostrar níveis ocultos',
  },
  command: {
    label: 'Paleta de comandos',
    placeholder: 'Buscar um comando',
    goTo: 'Ir para',
    emptyHeading: 'Nenhum comando encontrado',
    emptyDescription: 'Tente outra palavra.',
    results: '{count} resultados',
    hintNavigate: 'Navegar',
    hintOpen: 'Abrir',
    hintClose: 'Fechar',
  },
  user: {
    name: 'Ada Lovelace',
    status: 'Administradora',
    profile: 'Perfil',
    signOut: 'Sair',
    signedOut: 'Sessão encerrada. Esta é uma aplicação de prova, nada foi alterado.',
  },
  labels: {
    close: 'Fechar',
    toastRegion: 'Notificações',
  },
  states: {
    comingSoonHeading: 'Em construção',
    comingSoonDescription: 'Esta tela chega nas próximas tarefas da aplicação de prova.',
    errorHeading: 'Não foi possível carregar',
    errorDescription: 'Tente de novo em instantes.',
    retry: 'Tentar de novo',
  },
  pages: {
    dashboardDescription: 'Indicadores, receita e atividade recente.',
    ordersDescription: 'Lista de pedidos com filtros, ordenação e seleção.',
    settingsDescription: 'Perfil, notificações e aparência.',
  },
};
