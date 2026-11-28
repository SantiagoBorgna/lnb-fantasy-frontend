import { Trophy } from 'lucide-react'

const CELESTE = '#75AADB'

/** Recuadro celeste con el premio del evento, igual al del banner del inicio. */
export default function PremioRelampago({ premio, className = '' }) {
    if (!premio) return null
    return (
        <div className={`flex items-center justify-center gap-2 rounded-xl border border-[#75AADB] bg-[#75AADB]/15 px-4 py-2.5 text-white text-sm font-extrabold ${className}`}>
            <Trophy className="w-4 h-4 shrink-0" style={{ color: CELESTE }} />
            <span><span style={{ color: CELESTE }}>PREMIO:</span> {premio}</span>
        </div>
    )
}
