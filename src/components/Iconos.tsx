// Íconos de línea, simples, para la navegación y botones redondos.
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24' }

export const IcoInicio = () => <svg {...base}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
export const IcoAprende = () => <svg {...base}><path d="M7 19H4.5a1.5 1.5 0 0 1-1.3-2.25L5.6 12.6" /><path d="m11 19h8.5a1.5 1.5 0 0 0 1.3-2.25L18.4 12.6" /><path d="m14 16-3 3 3 3" /><path d="M8.3 7.7 10.7 3.6a1.5 1.5 0 0 1 2.6 0l2.4 4.1" /><path d="m4 9 4.3-1.3L9.6 12" /><path d="m14.5 11.5 1.2-3.8L20 9" /></svg>
export const IcoRecicla = () => <svg {...base}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
export const IcoParticipa = () => <svg {...base}><path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z" /><path d="M17 9a4 4 0 0 1 0 6" /><path d="M7 14v4" /></svg>
export const IcoVigila = () => <svg {...base}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
export const IcoFlecha = () => <svg {...base}><path d="M7 17 17 7M9 7h8v8" /></svg>
export const IcoDerecha = () => <svg {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const IcoCamara = () => <svg {...base}><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
export const IcoQR = () => <svg {...base}><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" /><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 20.5h2M20.5 14v2" /></svg>
export const IcoFoco = () => <svg {...base}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z" /></svg>
export const IcoCalendario = () => <svg {...base}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
export const IcoReloj = () => <svg {...base}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
export const IcoBocina = () => <svg {...base} width="16" height="16"><path d="M4 10v4h3.5L12 18V6L7.5 10z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
export const IcoRegalo = () => <svg {...base}><rect x="3.5" y="8" width="17" height="5" rx="1.5" /><path d="M5 13v6.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V13M12 8v12.5M12 8S10.5 3.5 8 4.5 9 8 12 8zm0 0s1.5-4.5 4-3.5S15 8 12 8z" /></svg>
