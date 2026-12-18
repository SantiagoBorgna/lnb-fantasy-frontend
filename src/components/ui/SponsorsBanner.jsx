import React from 'react';

// Para agregar un sponsor: subir el logo a public/sponsors/ y sumar una entrada acá.
// `url` es opcional: si está, el logo linkea al Instagram (o la web) del sponsor.
const sponsors = [
    { id: 'balon-al-aire', name: 'Balón al Aire', logoUrl: '/sponsors/balon-al-aire.png', url: 'https://www.instagram.com/balonalaire/' },
    { id: 'playmoves', name: 'Playmoves', logoUrl: '/sponsors/playmoves.png', url: 'https://www.instagram.com/playmoves/' },
    { id: 'veta', name: 'Veta', logoUrl: '/sponsors/veta.png', url: 'https://www.instagram.com/vetamates/' },
    { id: 'encantos-velas-de-soja', name: 'Encantos Velas de Soja', logoUrl: '/sponsors/encantos-velas-de-soja.png', url: 'https://www.instagram.com/encantosvelasdesoja/' },
    { id: 'warlus', name: 'Warlus', logoUrl: '/sponsors/warlus.png', url: 'https://www.warlus.com.ar/' },
    { id: 'scouteado', name: 'Scouteado', logoUrl: '/sponsors/scouteado.png', url: 'https://scouteado.com/liga_nacional/' },
];

// Una vuelta del carrusel tiene al menos esta cantidad de logos (repitiendo la lista si hace falta),
// para que la pista siempre sea más ancha que la pantalla y no quede un hueco.
const MIN_LOGOS_POR_VUELTA = 6;
// Segundos que tarda cada logo en pasar: con más sponsors la vuelta dura más pero la velocidad es la misma.
const SEGUNDOS_POR_LOGO = 2.5;

const SponsorLogo = ({ sponsor, className, oculto = false }) => {
    const logo = (
        <img
            src={sponsor.logoUrl}
            alt={oculto ? '' : sponsor.name}
            title={sponsor.name}
            draggable={false}
            className={`object-contain transition-transform hover:scale-105 ${className}`}
        />
    );
    return sponsor.url ? (
        <a href={sponsor.url} target="_blank" rel="noopener noreferrer" className="shrink-0" tabIndex={oculto ? -1 : undefined}>{logo}</a>
    ) : (
        <div className="shrink-0">{logo}</div>
    );
};

const Carrusel = () => {
    const repeticiones = Math.ceil(MIN_LOGOS_POR_VUELTA / sponsors.length);
    const vuelta = Array.from({ length: repeticiones }).flatMap(() => sponsors);
    const duracion = `${vuelta.length * SEGUNDOS_POR_LOGO}s`;

    return (
        <div
            className="w-full overflow-hidden"
            style={{
                maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            }}
        >
            {/* La vuelta va dos veces: la animación corre la pista la mitad de su ancho y vuelve a empezar sin salto */}
            <div className="flex w-max items-center animate-sponsors-marquee" style={{ animationDuration: duracion }}>
                {[0, 1].map(copia => vuelta.map((s, i) => (
                    <div key={`${copia}-${i}-${s.id}`} className="px-5 md:px-6" aria-hidden={copia === 1 || i >= sponsors.length ? true : undefined}>
                        <SponsorLogo sponsor={s} className="h-[72px] md:h-16" oculto={copia === 1 || i >= sponsors.length} />
                    </div>
                )))}
            </div>
        </div>
    );
};

// carrusel: 'movil' → carrusel en móvil y fila fija en PC; 'siempre' → carrusel también en PC
// (para columnas angostas como el ranking del Relámpago, donde no entran todos en una línea).
const SponsorsBanner = ({ className = '', carrusel = 'movil' }) => {
    if (sponsors.length === 0) return null;

    return (
        <div className={`w-full bg-background py-4 flex flex-col items-center justify-center gap-3 ${className}`}>
            <p className="text-[10px] text-textMuted uppercase tracking-widest font-bold">
                {sponsors.length === 1 ? 'Nos acompaña' : 'Nos acompañan'}
            </p>
            <div className={carrusel === 'siempre' ? 'w-full' : 'w-full md:hidden'}>
                <Carrusel />
            </div>
            {carrusel !== 'siempre' && (
                <div className="hidden md:flex flex-row flex-wrap items-center justify-center gap-12 px-4">
                    {sponsors.map(s => <SponsorLogo key={s.id} sponsor={s} className="h-16" />)}
                </div>
            )}
        </div>
    );
};

export default SponsorsBanner;
