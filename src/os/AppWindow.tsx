import { memo } from 'react'
import { AppContent, windowTitle } from '../apps/registry'
import { useT } from '../i18n'
import { Window } from './Window'
import type { Win } from './windows'

/** Janela com o app dentro. Só se refaz quando ela mesma muda, e não a cada mudança em outra janela. */
export const AppWindow = memo(function AppWindow({ win }: { win: Win }) {
  const t = useT()
  return (
    <Window win={win} title={windowTitle(win, t)}>
      <Content app={win.app} slug={win.slug} />
    </Window>
  )
})

// arrastar ou trazer para a frente muda a posição da janela, não o que há dentro dela
const Content = memo(function Content({ app, slug }: Pick<Win, 'app' | 'slug'>) {
  return <AppContent win={{ app, slug }} />
})
