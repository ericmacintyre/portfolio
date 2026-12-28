/** Título na voz do Eric: o ponto final sai na cor da marca (ou do projeto, no case). */
export function Dotted({ children }: { children: string }) {
  if (!children.endsWith('.')) return <>{children}</>
  return (
    <>
      {children.slice(0, -1)}
      <span className="dot">.</span>
    </>
  )
}
