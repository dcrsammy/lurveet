// Plain text from the editor: a blank line starts a new paragraph, "## " starts a heading
export default function Prose({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).filter(b => b.trim()).map((b, i) => b.startsWith('## ')
    ? <div key={i}><h2>{b.split('\n')[0].slice(3)}</h2>{b.includes('\n') && <p style={{ whiteSpace: 'pre-line' }}>{b.slice(b.indexOf('\n') + 1)}</p>}</div>
    : <p key={i} style={{ whiteSpace: 'pre-line', marginBottom: 14 }}>{b}</p>)}</>
}
