/**
 * De onde a próxima janela nasce. Quem abre um case por uma capa guarda aqui a posição dela, e a
 * janela cresce dali. Sem isso (menu, busca, endereço), ela abre no lugar, como as outras.
 */
export type Launch = { id: string; x: number; y: number; w: number; src: string; at: number }

let last: Launch | null = null

export function launchFrom(id: string, el: Element | null | undefined) {
  const img = el?.querySelector('img')
  const box = img?.getBoundingClientRect()
  last = img && box?.width ? { id, x: box.left + box.width / 2, y: box.top + box.height / 2, w: box.width, src: img.currentSrc || img.src, at: performance.now() } : null
}

/** Só vale para a janela pedida, e logo depois do clique. */
export function launchOf(id: string) {
  return last?.id === id && performance.now() - last.at < 400 ? last : null
}
