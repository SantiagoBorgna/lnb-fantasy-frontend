import { useState, useMemo, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { useGameStore } from '../store/gameStore'
import { useUiStore } from '../store/uiStore'
import { useCountdown } from '../hooks/useCountdown'
import { getJornadaProxima, getJornadaActiva, getJornadas } from '../api/jornadaApi'
import { getPlantel } from '../api/plantelApi'
import {
    getRankingGlobal, getMiPosicion
} from '../api/rankingApi'
import { getTablaTorneo } from '../api/torneoApi'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import CamisetaSVG from '../components/jugador/CamisetaSVG'
import { useAyuda } from '../hooks/useAyuda'
import ModalAyuda from '../components/ui/ModalAyuda'
import BotonAyuda from '../components/ui/BotonAyuda'
import PerfilModal from '../components/ui/PerfilModal'
import { AYUDA } from '../components/ui/ayudaContenido'
import DashboardClasicoGlobal from '../components/dashboard/DashboardClasicoGlobal'
import DashboardDraftClasico from '../components/dashboard/DashboardDraftClasico'
import DashboardDraftH2H from '../components/dashboard/DashboardDraftH2H'
import SponsorsBanner from '../components/ui/SponsorsBanner'
import BannerSeleccion from '../components/dashboard/BannerSeleccion'
import BannerSorteoNavidad from '../components/dashboard/BannerSorteoNavidad'

export default function DashboardPage() {
    const usuario = useAuthStore(state => state.usuario)
    const { contextoActual, misLigasDraft } = useGameStore()

    const torneoActual = misLigasDraft?.find(t => t.id === contextoActual)

    const { abierto, abrir, cerrar } = useAyuda('dashboard')
    const [modalPerfilAbierto, setModalPerfilAbierto] = useState(false)

    // ── Consultas Base ──
    const { data: activaData } = useQuery({ queryKey: ['jornadaActiva'], queryFn: getJornadaActiva })
    const { data: proximaData } = useQuery({ queryKey: ['jornadaProxima'], queryFn: getJornadaProxima })
    
    const { data: plantel, isFetching: loadingPlantel } = useQuery({ 
        queryKey: ['plantel', torneoActual?.id], 
        queryFn: () => getPlantel(torneoActual?.id)
    })

    const { data: jornadasRes } = useQuery({ queryKey: ['jornadas'], queryFn: getJornadas })
    
    const { data: rankGlobalRes, isFetching: loadingRank } = useQuery({
        queryKey: ['rankingGlobal', torneoActual?.id],
        queryFn: () => torneoActual ? getTablaTorneo(torneoActual.id) : getRankingGlobal(6)
    })

    const { data: miPosRes } = useQuery({
        queryKey: ['miPosicion'],
        queryFn: () => getMiPosicion()
    })
    // Cada usuario tiene un único equipo virtual: identifica mi fila tanto en el ranking global como en las tablas de torneo
    const miEquipoId = miPosRes?.equipoVirtualId ?? null

    const jornadas = useMemo(() => {
        if (!jornadasRes) return [];
        return jornadasRes.filter(j => j.estado === 'FINALIZADA').sort((a, b) => b.numero - a.numero)
    }, [jornadasRes]);

    const showToast = useUiStore(state => state.showToast);

    // Check for BAJA
    useEffect(() => {
        if (plantel?.jugadores?.some(j => j.estado === 'BAJA')) {
            const alertedIdsStr = sessionStorage.getItem(`baja_alerted_${usuario?.id}`) || '[]';
            let alertedIds = [];
            try {
                const parsed = JSON.parse(alertedIdsStr);
                if (Array.isArray(parsed)) alertedIds = parsed;
            } catch (e) {
                // Ignore parse error
            }
            const bjas = plantel.jugadores.filter(j => j.estado === 'BAJA');
            const nuevasBajas = bjas.filter(j => !alertedIds.includes(j.jugadorRealId));

            if (nuevasBajas.length > 0) {
                const textoBajas = nuevasBajas.map(j => `${j.nombreCompleto.split(',')[0]} fue cortado por ${j.equipoNombre}`).join(', y ');
                showToast(`${textoBajas}, acomodá tu equipo ahora!`, 'error', { persist: true, centered: true, size: 'lg' });
                
                const newAlertedIds = [...alertedIds, ...nuevasBajas.map(j => j.jugadorRealId)];
                sessionStorage.setItem(`baja_alerted_${usuario?.id}`, JSON.stringify(newAlertedIds));
            }
        }
    }, [plantel, usuario, showToast]);

    // ── Derivación de Datos ──
    const jornada = useMemo(() => {
        if (activaData && plantel && plantel.jornadaNumero === activaData.numero) return activaData;
        if (proximaData) return proximaData;
        if (activaData) return activaData;
        return null;
    }, [activaData, proximaData, plantel])

    const countdown = useCountdown(jornada?.fechaInicio)

    // Mientras se juega una jornada, aviso de cuándo arranca la siguiente (si ya está cargada)
    const avisoSiguiente = useMemo(() => {
        if (jornada?.estado !== 'EN_JUEGO' || !proximaData?.fechaInicio) return null;
        if (proximaData.numero <= jornada.numero) return null;
        const inicio = new Date(proximaData.fechaInicio);
        if (isNaN(inicio)) return null;
        const semana = inicio.toLocaleDateString('es-AR', { weekday: 'long' });
        const dia = `${semana} ${String(inicio.getDate()).padStart(2, '0')}/${String(inicio.getMonth() + 1).padStart(2, '0')}`;
        const hora = inicio.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
        return { numero: proximaData.numero, dia, hora };
    }, [jornada, proximaData])

    const [rankingGlobal, miPosicion] = useMemo(() => {
        if (!rankGlobalRes) return [[], null];
        
        if (torneoActual) {
            const miFila = miEquipoId ? rankGlobalRes.find(f => f.equipoVirtualId === miEquipoId) : null;
            return [rankGlobalRes, miFila || null];
        } else {
            // Top 5 + mi fila (de /mi-posicion, que identifica por sesión y no depende del límite de la lista)
            const top5 = rankGlobalRes.slice(0, 5);
            const resultRank = miPosRes && miPosRes.posicion > 5
                ? [...top5, miPosRes]
                : rankGlobalRes.slice(0, 6);
            return [resultRank, miPosRes || null];
        }
    }, [rankGlobalRes, miPosRes, torneoActual, miEquipoId]);

    if (loadingPlantel && !plantel && loadingRank && !rankGlobalRes) {
        return <LoadingSpinner mensaje="Cargando dashboard..." />
    }

    return (
        <div className="space-y-4">
            {/* Banner Sponsors: Móvil (Arriba del perfil) */}
            <div className="md:hidden">
                <SponsorsBanner />
            </div>

            {/* ── Header ── */}
            <div className="flex items-center gap-3 !mt-0 md:!mt-2 cursor-pointer md:hover:opacity-80" onClick={() => setModalPerfilAbierto(true)}>
                <div className="w-12 h-12 rounded-full bg-primary flex items-center
                        justify-center text-white font-bold text-lg shrink-0 overflow-hidden">
                    {usuario?.avatarUrl ? (
                        <img src={usuario.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                        usuario?.nombreDisplay?.charAt(0).toUpperCase() ?? '?'
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-textMuted text-xs">Bienvenido/a</p>
                    <h2 className="text-textMain font-bold text-lg truncate">
                        {usuario?.nombreDisplay ?? 'Mánager'}
                    </h2>
                </div>
                {usuario?.equipoFavoritoId && (
                    <div className="ml-auto shrink-0">
                        <CamisetaSVG
                            colorPrincipal={usuario.colorPrincipal}
                            colorSecundario={usuario.colorSecundario}
                            modelo={usuario.modeloCamiseta}
                            numero=""
                            size={44}
                            mostrarEstado={false}
                        />
                    </div>
                )}
                <div className="pl-2" onClick={e => e.stopPropagation()}>
                    <BotonAyuda onClick={abrir} />
                </div>
            </div>

            {/* ── Sorteo navideño de Instagram (se oculta solo el 24/12 a las 12:00) ── */}
            <BannerSorteoNavidad />

            {/* ── Relámpago Selección (solo si hay uno con la inscripción abierta) ── */}
            <BannerSeleccion />

            {/* ── Jornada + Countdown (Full Width) ── */}
            {jornada ? (
                <div className="card space-y-4 py-8">
                    <div className="flex flex-col lg:flex-row items-center justify-center gap-6">
                        <div className="text-center">
                            <h2 className="text-textMain font-black text-lg md:text-xl lg:text-3xl uppercase tracking-wider">
                                {jornada.estado === 'EN_JUEGO' ? `SE ESTÁ JUGANDO LA JORNADA ${jornada.numero}` : `LA PRÓXIMA JORNADA COMIENZA EN:`}
                            </h2>
                        </div>

                        {jornada.estado !== 'EN_JUEGO' && countdown && (
                            <div className="flex items-center gap-4">
                                {[
                                    { valor: countdown.dias, label: 'd' },
                                    { valor: countdown.horas, label: 'h' },
                                    { valor: countdown.minutos, label: 'm' },
                                    { valor: countdown.segundos, label: 's' },
                                ].map(({ valor, label }) => (
                                    <div key={label} className="flex items-baseline gap-1">
                                        <span className="text-accent font-black text-3xl lg:text-4xl tabular-nums">
                                            {String(valor).padStart(2, '0')}
                                        </span>
                                        <span className="text-accent font-bold text-xl lg:text-2xl">{label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {avisoSiguiente && (
                        <div className="flex justify-center">
                            <p className="inline-block rounded-full bg-accent/10 border border-accent/30 px-4 py-1.5 text-center text-xs md:text-sm text-textMuted">
                                La jornada <span className="text-textMain font-bold">{avisoSiguiente.numero}</span> comienza el{' '}
                                <span className="text-textMain font-semibold">{avisoSiguiente.dia}</span> a las{' '}
                                <span className="text-textMain font-semibold">{avisoSiguiente.hora} hs</span>
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="card text-center py-6">
                    <h2 className="text-textMain font-bold">No hay próximas jornadas</h2>
                    <p className="text-textMuted text-sm">El torneo aún no comenzó o ya finalizó.</p>
                </div>
            )}

            {/* 🏆 CONTENIDO DINÁMICO SEGÚN EL MODO DEL TORNEO 🏆 */}
            {!torneoActual ? (
                <DashboardClasicoGlobal
                    plantel={plantel}
                    miPosicion={miPosicion}
                    rankingGlobal={rankingGlobal}
                    jornadas={jornadas}
                    jornadaSelInicial={jornadas[0]?.id}
                />
            ) : torneoActual.tipoPuntuacion === 'H2H' ? (
                <DashboardDraftH2H
                    rankingGlobal={rankingGlobal}
                    miEquipoId={miEquipoId}
                    contextoActual={torneoActual}
                />
            ) : (
                <DashboardDraftClasico
                    plantel={plantel}
                    miPosicion={miPosicion}
                    rankingGlobal={rankingGlobal}
                    miEquipoId={miEquipoId}
                    contextoActual={torneoActual}
                />
            )}

            {/* Banner Sponsors: PC (Al fondo del dashboard) */}
            <div className="hidden md:block">
                <SponsorsBanner />
            </div>

            <ModalAyuda
                pagina="dashboard"
                contenido={AYUDA.dashboard}
                onCerrar={cerrar}
                abierto={abierto}
            />

            <PerfilModal 
                isOpen={modalPerfilAbierto} 
                onClose={() => setModalPerfilAbierto(false)} 
            />
        </div>
    )
}