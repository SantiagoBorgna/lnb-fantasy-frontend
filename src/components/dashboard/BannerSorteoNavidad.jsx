import { ChevronRight, Gift } from 'lucide-react'

const ROJO = '#C8102E'
const DORADO = '#E8B04A'
const LINK_PUBLICACION = 'https://www.instagram.com/p/DhMJB9JlZTC/'
// Se sortea el 24/12 a las 12:00 (hora argentina): desde ahí el banner deja de mostrarse solo
const FIN_SORTEO = new Date('2026-12-24T12:00:00-03:00')

/**
 * Banner del sorteo navideño de Instagram (5 pases premium de 1 mes). Lleva a la publicación
 * y se oculta solo al momento del sorteo. Mismo formato que el banner del Relámpago Selección.
 */
export default function BannerSorteoNavidad() {
    if (new Date() >= FIN_SORTEO) return null

    return (
        <a
            href={LINK_PUBLICACION}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#0E1828] to-[#1C3C6E] shadow-lg hover:border-[#E8B04A]/60 transition-colors"
        >
            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 p-5 md:px-8 md:py-6">
                <div className="flex-1 min-w-0 flex flex-col items-center md:items-start gap-3 text-center md:text-left">
                    <span
                        className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-white text-sm md:text-base font-black tracking-[0.15em] shadow-md"
                        style={{ backgroundColor: ROJO }}
                    >
                        🎄 SORTEO NAVIDEÑO
                    </span>

                    <p className="text-white font-black uppercase leading-none tracking-tight text-[28px] md:text-4xl [text-shadow:0_3px_10px_rgba(0,0,0,0.5)]">
                        5 PASES <span style={{ color: DORADO }}>PREMIUM</span>
                    </p>

                    <span className="inline-flex items-center gap-2 rounded-lg border border-[#E8B04A] bg-[#E8B04A]/15 px-3 py-1.5 text-white text-sm font-extrabold">
                        <Gift className="w-4 h-4 shrink-0" style={{ color: DORADO }} />
                        <span><span style={{ color: DORADO }}>PREMIO:</span> 1 mes de Premium para 5 ganadores</span>
                    </span>

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1">
                        <span className="rounded-lg border border-white/35 px-2.5 py-0.5 text-white text-sm font-extrabold">
                            24/12 · 12:00
                        </span>
                        <span className="text-[#A9BCD0] text-xs md:text-sm font-semibold">
                            Seguinos, dale me gusta y etiquetá a un amigo en los comentarios
                        </span>
                    </div>
                </div>

                <span
                    className="inline-flex items-center justify-center gap-1 rounded-xl px-5 py-3 text-[#0E1828] text-sm md:text-base font-black tracking-wide shrink-0 group-hover:brightness-110 transition"
                    style={{ backgroundColor: DORADO }}
                >
                    PARTICIPÁ EN INSTAGRAM
                    <ChevronRight className="w-5 h-5" />
                </span>
            </div>
        </a>
    )
}
