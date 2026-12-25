export default defineAppConfig({
  ui: {
    colors: {
      primary: 'violet',
      neutral: 'zinc'
    },
    dashboardPanel: {
      slots: {
        // `--bottom-nav-space` só existe no layout que tem a barra de baixo.
        body: 'flex flex-col gap-4 sm:gap-6 flex-1 overflow-y-auto px-4 pt-4 pb-[calc(var(--bottom-nav-space,0px)+1rem)] sm:px-6 sm:pt-6 sm:pb-[calc(var(--bottom-nav-space,0px)+1.5rem)]'
      }
    },
    // No mobile o ícone do primeiro item só rouba largura de um breadcrumb que
    // já está apertado — o rótulo sozinho diz a mesma coisa.
    breadcrumb: {
      slots: {
        linkLeadingIcon: 'hidden lg:block',
        // Só os dois últimos níveis no mobile. Os separadores também são `li`,
        // daí o 4 pra esconder do antepenúltimo nível pra trás.
        item: 'max-sm:nth-last-[n+4]:hidden',
        separator: 'max-sm:nth-last-[n+4]:hidden'
      }
    },
    // Os botões de tema e notificações do layout são `fixed` sobre a navbar:
    // sem esse espaço o título passa por baixo deles.
    dashboardNavbar: {
      slots: {
        root: 'pe-28 sm:pe-28',
        toggle: 'hidden'
      }
    },
    // O botão de fechar é `absolute top-4 end-4` e nada reservava espaço pra
    // ele: título longo passava por baixo do X. O espaço vai no `wrapper`, e
    // não no `header`, porque o wrapper só é renderizado no header padrão —
    // assim quem substitui o slot `#header` e traz o próprio botão de fechar
    // não herda um padding fantasma. O `min-w-0` deixa o texto quebrar linha
    // em vez de estourar.
    modal: {
      slots: {
        wrapper: 'min-w-0 flex-1 pe-8',
        title: 'break-words'
      }
    },
    slideover: {
      slots: {
        wrapper: 'min-w-0 flex-1 pe-8',
        title: 'break-words'
      }
    }
  }
})
