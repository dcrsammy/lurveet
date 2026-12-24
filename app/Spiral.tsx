// The Lurveet spiral
const points = Array.from({ length: 700 }, (_, i) => { const a = i / 699 * 10 * Math.PI, r = 2 + a * 1.55; return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}` }).join(' ')
export default function Spiral({ className }: { className: string }) { return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><polyline points={points} pathLength={1} /></svg> }
