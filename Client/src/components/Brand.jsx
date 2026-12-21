import { Sparkles } from 'lucide-react'

export function Mark() {
  return <span className="mark"><Sparkles size={21} fill="white" /></span>
}

export default function Brand() {
  return <div className="brand"><Mark />Nexora AI</div>
}

export function Waves() {
  return <svg className="waves" aria-hidden="true" viewBox="0 0 800 510" preserveAspectRatio="none" fill="none">
    <defs><linearGradient id="spectrum">
      <stop stopColor="#8ddfff"/><stop offset=".45" stopColor="#b9a1ff"/><stop offset="1" stopColor="#ffb9f2"/>
    </linearGradient></defs>
    <g stroke="url(#spectrum)" strokeWidth="1">
      {Array.from({length: 72}, (_, i) => <path key={i} opacity={0.22 + i/230}
        d={`M-10 ${85+i*4} C240 ${530-i*5} 510 ${-200+i*10} 820 ${220-i*2}`} />)}
    </g>
  </svg>
}
