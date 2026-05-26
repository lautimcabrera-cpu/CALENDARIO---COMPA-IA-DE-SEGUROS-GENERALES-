import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://tgfvrzoglxlfjgqfayjx.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRnZnZyem9nbHhsZmpncWZheWp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNDEzOTcsImV4cCI6MjA5NDgxNzM5N30.J1TByzxmy7_l8Vb0pauYZFC9git4XmsMpDfcciq7Jbw';
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const TODAY = new Date().toISOString().split('T')[0];
const CUIT = '33-71819294-9';
const MEMBER_COLORS = [
  '#4090f0',
  '#10b981',
  '#a855f7',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
];
const mColor = (name, list) => {
  const i = list.indexOf(name);
  return i >= 0 ? MEMBER_COLORS[i % MEMBER_COLORS.length] : '#475569';
};

const diff = (a, b) =>
  Math.round(
    (new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000
  );
const fmt = (ds) => {
  if (!ds) return '—';
  const [, m, d] = ds.split('-');
  return `${+d} ${
    [
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic',
    ][+m - 1]
  }`;
};
const fmtL = (ds) => {
  if (!ds) return '—';
  const [, m, d] = ds.split('-');
  return `${+d} de ${
    [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ][+m - 1]
  }`;
};
const addD = (ds, n) => {
  const d = new Date(ds + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
};
const gcal = (t, ds, det) => {
  const d = ds.replace(/-/g, ''),
    n = addD(ds, 1).replace(/-/g, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    t
  )}&dates=${d}/${n}&details=${encodeURIComponent(det)}`;
};
const mkKey = (ds) => ds.substring(0, 7);
const enc = (s) => btoa(unescape(encodeURIComponent(s)));
const dec = (s) => {
  try {
    return decodeURIComponent(escape(atob(s)));
  } catch {
    return s;
  }
};

const P = {
  bg: '#0d2040',
  bg2: '#122658',
  bg3: '#183278',
  card: '#1e3d88',
  border: '#2d54b8',
  border2: '#2448a8',
  accent: '#4090f0',
  accent2: '#60aaff',
  accent3: '#90c8ff',
  text: '#e8eef8',
  text2: '#b0ccf0',
  text3: '#7098d0',
  green: '#4ade80',
  greenBg: '#052e16',
  greenBd: '#166534',
  red: '#f87171',
  redBg: '#2d0000',
  redBd: '#7f1d1d',
  yellow: '#fbbf24',
  yellowBg: '#292207',
  yellowBd: '#78350f',
  blue: '#60aaff',
  blueBg: '#0c1f4a',
  blueBd: '#1e3a6e',
};

const CATS = {
  contable: {
    label: 'Contable',
    color: P.accent2,
    bg: '#0c2060',
    dot: '#4090f0',
  },
  inversiones: {
    label: 'Inversiones',
    color: '#c084fc',
    bg: '#1a0a3d',
    dot: '#a855f7',
  },
  estadistico: {
    label: 'Estadístico',
    color: '#2dd4bf',
    bg: '#042f2e',
    dot: '#14b8a6',
  },
  reservas: {
    label: 'Reservas',
    color: '#4ade80',
    bg: '#052e16',
    dot: '#22c55e',
  },
  legal: {
    label: 'Legal/Judicial',
    color: '#fbbf24',
    bg: '#292207',
    dot: '#f59e0b',
  },
  contrib: {
    label: 'Contrib. SSN',
    color: '#fb923c',
    bg: '#2c0a00',
    dot: '#f97316',
  },
  imp_nac: {
    label: 'ARCA Nacional',
    color: '#38bdf8',
    bg: '#082f49',
    dot: '#0ea5e9',
  },
  imp_prov: {
    label: 'ASIP/Prov.',
    color: '#e879f9',
    bg: '#2d0a3d',
    dot: '#d946ef',
  },
  custom: {
    label: 'Personalizada',
    color: '#fb7185',
    bg: '#2d0a1a',
    dot: '#f43f5e',
  },
};
const MN = [
  '',
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

// Sistema por categoría (corregido)
const LINKS = {
  contable: { url: 'https://login.ssn.gob.ar', site: 'SINENSUP – SSN' },
  inversiones: {
    url: 'https://www.argentina.gob.ar/superintendencia-de-seguros/mercado-asegurador/regimen-de-informacion',
    site: 'Régimen de Información (API)',
  },
  estadistico: { url: 'https://login.ssn.gob.ar', site: 'SINENSUP – SSN' },
  reservas: { url: 'https://login.ssn.gob.ar', site: 'SINENSUP – SSN' },
  legal: { url: 'https://login.ssn.gob.ar', site: 'SINENSUP – SSN' },
  contrib: {
    url: 'https://gestionartu.ssn.gob.ar',
    site: 'GESTIONAR TU – SSN',
  },
  imp_nac: {
    url: 'https://auth.afip.gob.ar/contribuyente/',
    site: 'ARCA / AFIP',
  },
  imp_prov: { url: 'https://asip.santacruz.gob.ar', site: 'ASIP Santa Cruz' },
};

const INFO = {
  'eecc-t2': {
    que: 'Presentar los Estados Contables del T2 (Oct–Dic 2025) en SINENSUP.',
    pasos: [
      'Preparar EECC al 31/12/2025 con firma del contador',
      'Ingresar a SINENSUP → Balances → EECC Trimestrales',
      'Adjuntar balance, cuadros y notas',
      'Confirmar envío y guardar constancia',
    ],
    datos: [
      'Balance al 31/12/2025',
      'Estado de resultados',
      'Notas firmadas',
      'Usuario y clave SINENSUP',
    ],
  },
  'eecc-t3': {
    que: 'Presentar los Estados Contables del T3 (Ene–Mar 2026) en SINENSUP.',
    pasos: [
      'Preparar EECC al 31/03/2026',
      'SINENSUP → Balances → EECC Trimestrales',
      'Adjuntar cuadros y notas',
      'Confirmar envío',
    ],
    datos: ['Balance al 31/03/2026', 'Notas firmadas', 'Usuario SINENSUP'],
  },
  'eecc-t4': {
    que: 'Presentar el Balance Anual FY25-26 (cierre 30/06/2026) en SINENSUP.',
    pasos: [
      'Preparar balance anual con auditoría externa',
      'SINENSUP → Balances → Balance Anual',
      'Adjuntar dictamen auditor, memoria y cuadros',
      'Confirmar envío',
    ],
    datos: [
      'Balance auditado al 30/06/2026',
      'Dictamen auditor externo',
      'Memoria del ejercicio',
      'Acta directorio aprobatoria',
    ],
  },
  'eecc-t1-27': {
    que: 'Presentar los EECC T1 FY26-27 (Jul–Sep 2026) en SINENSUP.',
    pasos: [
      'Preparar EECC al 30/09/2026',
      'SINENSUP → Balances → EECC Trimestrales',
      'Confirmar envío',
    ],
    datos: ['Balance al 30/09/2026', 'Usuario SINENSUP'],
  },
  'prod-nov25': {
    que: 'Informar producción mensual noviembre 2025 en SINENSUP.',
    pasos: [
      'Extraer reporte de producción nov/25',
      'SINENSUP → Información Estadística → Producción Mensual → 11/2025',
      'Completar por ramo y confirmar',
    ],
    datos: [
      'Producción nov/25 por ramo',
      'Primas emitidas/anuladas',
      'Nº pólizas',
      'Usuario SINENSUP',
    ],
  },
  'prod-dic25': {
    que: 'Informar producción mensual diciembre 2025.',
    pasos: [
      'Extraer producción dic/25',
      'SINENSUP → Producción Mensual → 12/2025',
      'Confirmar',
    ],
    datos: ['Producción dic/25', 'Usuario SINENSUP'],
  },
  'prod-ene26': {
    que: 'Informar producción mensual enero 2026.',
    pasos: [
      'Extraer producción ene/26',
      'SINENSUP → Producción Mensual → 01/2026',
      'Confirmar',
    ],
    datos: ['Producción ene/26', 'Usuario SINENSUP'],
  },
  'prod-feb26': {
    que: 'Informar producción mensual febrero 2026.',
    pasos: [
      'Extraer producción feb/26',
      'SINENSUP → Producción Mensual → 02/2026',
      'Confirmar',
    ],
    datos: ['Producción feb/26', 'Usuario SINENSUP'],
  },
  'prod-mar26': {
    que: 'Informar producción mensual marzo 2026.',
    pasos: [
      'Extraer producción mar/26',
      'SINENSUP → Producción Mensual → 03/2026',
      'Confirmar',
    ],
    datos: ['Producción mar/26', 'Usuario SINENSUP'],
  },
  'prod-abr26': {
    que: 'Informar producción mensual abril 2026.',
    pasos: [
      'Extraer producción abr/26',
      'SINENSUP → Producción Mensual → 04/2026',
      'Confirmar',
    ],
    datos: ['Producción abr/26', 'Usuario SINENSUP'],
  },
  'prod-may26': {
    que: 'Informar producción mensual mayo 2026.',
    pasos: [
      'Extraer producción may/26',
      'SINENSUP → Producción Mensual → 05/2026',
      'Confirmar',
    ],
    datos: ['Producción may/26', 'Usuario SINENSUP'],
  },
  'prod-jun26': {
    que: 'Informar producción mensual junio 2026.',
    pasos: [
      'Extraer producción jun/26',
      'SINENSUP → Producción Mensual → 06/2026',
      'Confirmar',
    ],
    datos: ['Producción jun/26', 'Usuario SINENSUP'],
  },
  'prod-jul26': {
    que: 'Informar producción mensual julio 2026.',
    pasos: [
      'Extraer producción jul/26',
      'SINENSUP → Producción Mensual → 07/2026',
      'Confirmar',
    ],
    datos: ['Producción jul/26', 'Usuario SINENSUP'],
  },
  'prod-ago26': {
    que: 'Informar producción mensual agosto 2026.',
    pasos: [
      'Extraer producción ago/26',
      'SINENSUP → Producción Mensual → 08/2026',
      'Confirmar',
    ],
    datos: ['Producción ago/26', 'Usuario SINENSUP'],
  },
  'prod-sep26': {
    que: 'Informar producción mensual septiembre 2026.',
    pasos: [
      'Extraer producción sep/26',
      'SINENSUP → Producción Mensual → 09/2026',
      'Confirmar',
    ],
    datos: ['Producción sep/26', 'Usuario SINENSUP'],
  },
  'prod-oct26': {
    que: 'Informar producción mensual octubre 2026.',
    pasos: [
      'Extraer producción oct/26',
      'SINENSUP → Producción Mensual → 10/2026',
      'Confirmar',
    ],
    datos: ['Producción oct/26', 'Usuario SINENSUP'],
  },
  'prod-nov26': {
    que: 'Informar producción mensual noviembre 2026.',
    pasos: [
      'Extraer producción nov/26',
      'SINENSUP → Producción Mensual → 11/2026',
      'Confirmar',
    ],
    datos: ['Producción nov/26', 'Usuario SINENSUP'],
  },
  'polsin-t2': {
    que: 'Informar pólizas y siniestros del T2 (Oct–Dic 2025) en SINENSUP.',
    pasos: [
      'Reporte pólizas vigentes al 31/12/25',
      'Reporte siniestros del trimestre',
      'SINENSUP → Información Estadística → Pólizas y Siniestros → T2',
      'Confirmar',
    ],
    datos: ['Pólizas al 31/12/25', 'Siniestros T2', 'Usuario SINENSUP'],
  },
  'polsin-t3': {
    que: 'Informar pólizas y siniestros del T3 (Ene–Mar 2026).',
    pasos: [
      'Reporte pólizas al 31/03/26',
      'Siniestros T3',
      'SINENSUP → Pólizas y Siniestros → T3',
      'Confirmar',
    ],
    datos: ['Pólizas al 31/03/26', 'Siniestros T3', 'Usuario SINENSUP'],
  },
  'polsin-t4': {
    que: 'Informar pólizas y siniestros del ejercicio anual FY25-26.',
    pasos: [
      'Reporte pólizas al 30/06/26',
      'Siniestros anuales',
      'SINENSUP → Pólizas y Siniestros → Anual',
      'Confirmar',
    ],
    datos: ['Pólizas al 30/06/26', 'Siniestros anuales', 'Usuario SINENSUP'],
  },
  'polsin-t1-27': {
    que: 'Informar pólizas y siniestros T1 FY26-27.',
    pasos: [
      'Reporte pólizas al 30/09/26',
      'SINENSUP → Pólizas y Siniestros → T1 FY26-27',
      'Confirmar',
    ],
    datos: ['Pólizas al 30/09/26', 'Usuario SINENSUP'],
  },
  reaseg: {
    que: 'Informar contratos de reaseguros pasivos y activos del FY25-26 en SINENSUP.',
    pasos: [
      'Reunir contratos de reaseguro cedido y aceptado',
      'SINENSUP → Información Estadística → Reaseguros',
      'Completar por reasegurador, ramo y modalidad',
      'Confirmar',
    ],
    datos: [
      'Contratos vigentes',
      'Primas cedidas/aceptadas',
      'CUIT reaseguradores',
      'Usuario SINENSUP',
    ],
  },
  distgeo: {
    que: 'Informar distribución geográfica de producción por provincia en SINENSUP.',
    pasos: [
      'Reporte primas por provincia',
      'SINENSUP → Distribución Geográfica',
      'Completar por ramo y provincia',
      'Confirmar',
    ],
    datos: ['Producción por provincia', 'Usuario SINENSUP'],
  },
  canales: {
    que: 'Informar canales de venta en SINENSUP.',
    pasos: [
      'Reporte producción por canal',
      'SINENSUP → Canales de Venta',
      'Completar por canal y ramo',
      'Confirmar',
    ],
    datos: ['Producción por canal', 'Usuario SINENSUP'],
  },
  personal: {
    que: 'Informar nómina de personal, productores y agentes al 31/12 en SINENSUP.',
    pasos: [
      'Listado empleados al 31/12',
      'Listado productores/agentes con matrícula',
      'SINENSUP → Personal de la Entidad',
      'Confirmar',
    ],
    datos: [
      'Nómina empleados',
      'Productores/agentes con matrícula',
      'Usuario SINENSUP',
    ],
  },
  'saa-2': {
    que: 'Presentar Informe SAA bimestral Mar–Abr 2026 en SINENSUP.',
    pasos: [
      'Calcular indicadores SAA del bimestre',
      'SINENSUP → Informe SAA → Mar-Abr',
      'Completar ratios requeridos',
      'Confirmar',
    ],
    datos: [
      'Indicadores financieros del bimestre',
      'Ratios liquidez/solvencia',
      'Usuario SINENSUP',
    ],
  },
  'saa-3': {
    que: 'Informe SAA bimestral May–Jun 2026.',
    pasos: ['Calcular indicadores', 'SINENSUP → SAA → May-Jun', 'Confirmar'],
    datos: ['Indicadores financieros', 'Usuario SINENSUP'],
  },
  'saa-4': {
    que: 'Informe SAA bimestral Jul–Ago 2026.',
    pasos: ['Calcular indicadores', 'SINENSUP → SAA → Jul-Ago', 'Confirmar'],
    datos: ['Indicadores financieros', 'Usuario SINENSUP'],
  },
  'saa-5': {
    que: 'Informe SAA bimestral Sep–Oct 2026.',
    pasos: ['Calcular indicadores', 'SINENSUP → SAA → Sep-Oct', 'Confirmar'],
    datos: ['Indicadores financieros', 'Usuario SINENSUP'],
  },
  'inv-abr': {
    que: 'Informar stock de inversiones al 30/04/2026 vía Régimen de Información (API).',
    pasos: [
      'Preparar JSON con posición de cartera al 30/04/26',
      'Abrir Postman → colección RI Inversiones → Stock Mensual',
      'Ejecutar request POST al endpoint SSN con el token vigente',
      'Verificar respuesta 200 OK y guardar evidencia',
    ],
    datos: [
      'Cartera al 30/04/26 (valores nominales y de mercado)',
      'Token de autenticación API vigente',
      'Colección Postman configurada',
      'Entidades depositarias',
    ],
  },
  'inv-may': {
    que: 'Stock de inversiones al 31/05/2026 vía API (Régimen de Información).',
    pasos: [
      'Preparar JSON cartera al 31/05/26',
      'Postman → RI Inversiones → Stock Mensual',
      'Ejecutar y verificar 200 OK',
    ],
    datos: ['Cartera al 31/05/26', 'Token API vigente'],
  },
  'inv-jun': {
    que: 'Stock de inversiones al 30/06/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 30/06/26',
      'Postman → Stock Mensual',
      'Ejecutar y verificar 200 OK',
    ],
    datos: ['Cartera al 30/06/26', 'Token API'],
  },
  'inv-jul': {
    que: 'Stock de inversiones al 31/07/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 31/07/26',
      'Postman → Stock Mensual',
      'Ejecutar y verificar 200 OK',
    ],
    datos: ['Cartera al 31/07/26', 'Token API'],
  },
  'inv-ago': {
    que: 'Stock de inversiones al 31/08/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 31/08/26',
      'Postman → Stock Mensual',
      'Ejecutar 200 OK',
    ],
    datos: ['Cartera al 31/08/26', 'Token API'],
  },
  'inv-sep': {
    que: 'Stock de inversiones al 30/09/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 30/09/26',
      'Postman → Stock Mensual',
      'Ejecutar 200 OK',
    ],
    datos: ['Cartera al 30/09/26', 'Token API'],
  },
  'inv-oct': {
    que: 'Stock de inversiones al 31/10/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 31/10/26',
      'Postman → Stock Mensual',
      'Ejecutar 200 OK',
    ],
    datos: ['Cartera al 31/10/26', 'Token API'],
  },
  'inv-nov': {
    que: 'Stock de inversiones al 30/11/2026 vía API.',
    pasos: [
      'Preparar JSON cartera al 30/11/26',
      'Postman → Stock Mensual',
      'Ejecutar 200 OK',
    ],
    datos: ['Cartera al 30/11/26', 'Token API'],
  },
  'res-t2': {
    que: 'Presentar DDJJ de Reservas Técnicas del T2 (al 31/12/2025) en SINENSUP.',
    pasos: [
      'Calcular reservas técnicas al 31/12/25',
      'Verificar suficiencia según RGAA',
      'SINENSUP → Reservas → DDJJ T2',
      'Confirmar',
    ],
    datos: ['Cálculo reservas por ramo', 'Usuario SINENSUP'],
  },
  'res-t3': {
    que: 'DDJJ de Reservas del T3 al 31/03/2026.',
    pasos: [
      'Calcular reservas al 31/03/26',
      'SINENSUP → Reservas → T3',
      'Confirmar',
    ],
    datos: ['Reservas al 31/03/26', 'Usuario SINENSUP'],
  },
  'res-t4': {
    que: 'DDJJ de Reservas Anual al 30/06/2026.',
    pasos: [
      'Calcular reservas al 30/06/26',
      'SINENSUP → Reservas → Anual',
      'Confirmar',
    ],
    datos: ['Reservas al 30/06/26', 'Usuario SINENSUP'],
  },
  'res-t1-27': {
    que: 'DDJJ de Reservas T1 FY26-27 al 30/09/2026.',
    pasos: [
      'Calcular reservas al 30/09/26',
      'SINENSUP → Reservas → T1 FY26-27',
      'Confirmar',
    ],
    datos: ['Reservas al 30/09/26', 'Usuario SINENSUP'],
  },
  'juicios-t3': {
    que: 'Informar juicios y mediaciones del T3 FY25-26 en SINENSUP.',
    pasos: [
      'Relevar juicios activos al 31/03/26',
      'Relevar mediaciones en curso',
      'SINENSUP → Legal → Juicios y Mediaciones → T3',
      'Completar carátula, monto y estado por expediente',
      'Confirmar',
    ],
    datos: [
      'Listado juicios con tribunal y monto',
      'Estado procesal',
      'Mediaciones en curso',
      'Usuario SINENSUP',
    ],
  },
  'juicios-t4': {
    que: 'Informar juicios y mediaciones del ejercicio anual FY25-26.',
    pasos: [
      'Relevamiento al 30/06/26',
      'SINENSUP → Legal → Juicios Anual',
      'Confirmar',
    ],
    datos: ['Juicios al 30/06/26', 'Usuario SINENSUP'],
  },
  'juicios-t1-27': {
    que: 'Informar juicios y mediaciones T1 FY26-27.',
    pasos: [
      'Relevamiento al 30/09/26',
      'SINENSUP → Legal → Juicios T1',
      'Confirmar',
    ],
    datos: ['Juicios al 30/09/26', 'Usuario SINENSUP'],
  },
  estatutos: {
    que: 'Presentar texto ordenado del estatuto ante la SSN.',
    pasos: [
      'Reunir estatuto original y todas las reformas',
      'Redactar texto ordenado integrado',
      'TAD → Trámites SSN → Estatuto Texto Ordenado',
      'Adjuntar copia autenticada y actas',
      'Confirmar',
    ],
    datos: [
      'Estatuto original y reformas',
      'Texto ordenado firmado',
      'Actas de asamblea',
      'Clave fiscal TAD',
    ],
  },
  'djtu-t3': {
    que: 'Presentar DJTU + contribuciones ANSV y Bomberil del T3 en GESTIONAR TU.',
    pasos: [
      'Calcular primas devengadas del trimestre por ramo',
      'Calcular DJTU (0,5‰), ANSV y Bomberil según ramo',
      'GESTIONAR TU → DJTU → generar VEP → pagar en banco',
      'Cargar ANSV y Bomberil del mismo modo',
    ],
    datos: [
      'Primas devengadas T3 por ramo',
      'Usuario y clave GESTIONAR TU',
      'CBU o VEP para pago',
    ],
  },
  'alsep-t3': {
    que: 'Presentar informe ALSEP (Antilavado) del T3 en GESTIONAR TU.',
    pasos: [
      'Relevar operaciones del trimestre según normativa SSN',
      'GESTIONAR TU → ALSEP → T3',
      'Completar con operaciones reportables',
      'Confirmar',
    ],
    datos: ['Registro operaciones del trimestre', 'Usuario GESTIONAR TU'],
  },
  'djtu-t4': {
    que: 'DJTU + ANSV + Bomberil del ejercicio anual en GESTIONAR TU.',
    pasos: [
      'Calcular primas devengadas anuales por ramo',
      'GESTIONAR TU → DJTU Anual → VEP → pagar',
      'Cargar ANSV y Bomberil',
    ],
    datos: ['Primas anuales por ramo', 'Usuario GESTIONAR TU', 'CBU/VEP'],
  },
  'alsep-t4': {
    que: 'ALSEP Antilavado anual en GESTIONAR TU.',
    pasos: [
      'Relevar operaciones anuales',
      'GESTIONAR TU → ALSEP Anual',
      'Confirmar',
    ],
    datos: ['Operaciones anuales', 'Usuario GESTIONAR TU'],
  },
  'djtu-t1-27': {
    que: 'DJTU + ANSV + Bomberil del T1 FY26-27 en GESTIONAR TU.',
    pasos: ['Calcular primas T1', 'GESTIONAR TU → DJTU → VEP → pagar'],
    datos: ['Primas T1', 'Usuario GESTIONAR TU'],
  },
  'alsep-t1-27': {
    que: 'ALSEP Antilavado T1 FY26-27 en GESTIONAR TU.',
    pasos: ['Relevar operaciones T1', 'GESTIONAR TU → ALSEP T1', 'Confirmar'],
    datos: ['Operaciones T1', 'Usuario GESTIONAR TU'],
  },
  'iva-abr': {
    que: 'Presentar DDJJ de IVA + Libro IVA Digital de abril 2026 en ARCA.',
    pasos: [
      'Verificar Libro IVA Digital cargado (compras y ventas)',
      'ARCA → IVA → Presentar DDJJ 04/2026',
      'Controlar débito y crédito fiscal',
      'Generar VEP si hay saldo → pagar',
      'Guardar constancia',
    ],
    datos: [
      'Facturas ventas y compras abr/26',
      'CUIT y clave fiscal ARCA',
      'CBU si hay saldo',
    ],
  },
  'iva-may': {
    que: 'DDJJ IVA mayo 2026.',
    pasos: [
      'Verificar Libro IVA may/26',
      'ARCA → IVA → 05/2026',
      'VEP si hay saldo → pagar',
    ],
    datos: ['Facturas may/26', 'Clave ARCA'],
  },
  'iva-jun': {
    que: 'DDJJ IVA junio 2026.',
    pasos: ['ARCA → IVA → 06/2026', 'Pagar saldo'],
    datos: ['Facturas jun/26', 'Clave ARCA'],
  },
  'iva-jul': {
    que: 'DDJJ IVA julio 2026 (vto. 24/8 por feriado).',
    pasos: ['ARCA → IVA → 07/2026', 'Pagar antes del 24/08'],
    datos: ['Facturas jul/26', 'Clave ARCA'],
  },
  'iva-ago': {
    que: 'DDJJ IVA agosto 2026.',
    pasos: ['ARCA → IVA → 08/2026', 'Pagar saldo'],
    datos: ['Facturas ago/26', 'Clave ARCA'],
  },
  'iva-sep': {
    que: 'DDJJ IVA septiembre 2026.',
    pasos: ['ARCA → IVA → 09/2026', 'Pagar saldo'],
    datos: ['Facturas sep/26', 'Clave ARCA'],
  },
  'iva-oct': {
    que: 'DDJJ IVA octubre 2026 (vto. 23/11).',
    pasos: ['ARCA → IVA → 10/2026', 'Pagar antes del 23/11'],
    datos: ['Facturas oct/26', 'Clave ARCA'],
  },
  'iva-nov': {
    que: 'DDJJ IVA noviembre 2026.',
    pasos: ['ARCA → IVA → 11/2026', 'Pagar saldo'],
    datos: ['Facturas nov/26', 'Clave ARCA'],
  },
  'si-abr': {
    que: 'Presentar SICORE (retenciones) de abril 2026 en ARCA.',
    pasos: [
      'Generar archivo SICORE (RG 830)',
      'ARCA → SICORE → Importar archivo 04/2026',
      'VEP por retenciones → pagar',
      'Guardar constancia',
    ],
    datos: [
      'Archivo SICORE abr/26',
      'Retenciones practicadas',
      'Clave ARCA',
      'CBU',
    ],
  },
  'si-may': {
    que: 'SICORE mayo 2026.',
    pasos: ['Generar SICORE may/26', 'ARCA → SICORE → Importar', 'Pagar VEP'],
    datos: ['Archivo SICORE may/26', 'Clave ARCA'],
  },
  'si-jun': {
    que: 'SICORE junio 2026.',
    pasos: ['ARCA → SICORE → jun/26', 'Pagar VEP'],
    datos: ['Archivo jun/26', 'Clave ARCA'],
  },
  'si-jul': {
    que: 'SICORE julio 2026.',
    pasos: ['ARCA → SICORE → jul/26', 'Pagar VEP'],
    datos: ['Archivo jul/26', 'Clave ARCA'],
  },
  'si-ago': {
    que: 'SICORE agosto 2026.',
    pasos: ['ARCA → SICORE → ago/26', 'Pagar VEP'],
    datos: ['Archivo ago/26', 'Clave ARCA'],
  },
  'si-sep': {
    que: 'SICORE septiembre 2026.',
    pasos: ['ARCA → SICORE → sep/26', 'Pagar VEP'],
    datos: ['Archivo sep/26', 'Clave ARCA'],
  },
  'si-oct': {
    que: 'SICORE octubre 2026.',
    pasos: ['ARCA → SICORE → oct/26', 'Pagar VEP'],
    datos: ['Archivo oct/26', 'Clave ARCA'],
  },
  'si-nov': {
    que: 'SICORE noviembre 2026.',
    pasos: ['ARCA → SICORE → nov/26', 'Pagar VEP'],
    datos: ['Archivo nov/26', 'Clave ARCA'],
  },
  'f931-abr': {
    que: 'Presentar F.931 (cargas sociales) de abril 2026 en ARCA.',
    pasos: [
      'Generar F.931 desde SICOSS o sistema de sueldos',
      'ARCA → F.931 → Presentar 04/2026',
      'VEP por aportes y contribuciones → pagar',
      'Guardar constancia',
    ],
    datos: ['Nómina abr/26', 'Archivo F.931', 'Clave ARCA', 'CBU'],
  },
  'f931-may': {
    que: 'F.931 mayo 2026.',
    pasos: ['Generar F.931 may/26', 'ARCA → F.931 → 05/2026', 'Pagar VEP'],
    datos: ['Nómina may/26', 'Clave ARCA'],
  },
  'f931-jun': {
    que: 'F.931 junio 2026.',
    pasos: ['ARCA → F.931 → 06/2026', 'Pagar VEP'],
    datos: ['Nómina jun/26', 'Clave ARCA'],
  },
  'f931-jul': {
    que: 'F.931 julio 2026.',
    pasos: ['ARCA → F.931 → 07/2026', 'Pagar VEP'],
    datos: ['Nómina jul/26', 'Clave ARCA'],
  },
  'f931-ago': {
    que: 'F.931 agosto 2026.',
    pasos: ['ARCA → F.931 → 08/2026', 'Pagar VEP'],
    datos: ['Nómina ago/26', 'Clave ARCA'],
  },
  'f931-sep': {
    que: 'F.931 septiembre 2026.',
    pasos: ['ARCA → F.931 → 09/2026', 'Pagar VEP'],
    datos: ['Nómina sep/26', 'Clave ARCA'],
  },
  'f931-oct': {
    que: 'F.931 octubre 2026.',
    pasos: ['ARCA → F.931 → 10/2026', 'Pagar VEP'],
    datos: ['Nómina oct/26', 'Clave ARCA'],
  },
  'f931-nov': {
    que: 'F.931 noviembre 2026.',
    pasos: ['ARCA → F.931 → 11/2026', 'Pagar VEP'],
    datos: ['Nómina nov/26', 'Clave ARCA'],
  },
  'gcias-a1': {
    que: 'Pagar 1° anticipo de Ganancias FY26-27 en ARCA.',
    pasos: [
      'Calcular anticipo según DDJJ anterior',
      'ARCA → Ganancias → Anticipo 1°',
      'VEP → pagar antes del 14/08',
    ],
    datos: ['DDJJ Ganancias FY25-26', 'Clave ARCA', 'CBU'],
  },
  'gcias-a2': {
    que: 'Pagar 2° anticipo de Ganancias FY26-27.',
    pasos: ['ARCA → Ganancias → Anticipo 2°', 'VEP → pagar antes del 14/10'],
    datos: ['Cálculo anticipos', 'Clave ARCA'],
  },
  'gcias-a3': {
    que: 'Pagar 3° anticipo de Ganancias FY26-27.',
    pasos: ['ARCA → Ganancias → Anticipo 3°', 'VEP → pagar antes del 14/12'],
    datos: ['Cálculo anticipos', 'Clave ARCA'],
  },
  'gcias-dj': {
    que: 'Presentar DDJJ anual de Ganancias FY2025-2026 en ARCA.',
    pasos: [
      'Preparar balance impositivo del ejercicio',
      'Liquidar impuesto',
      'ARCA → Ganancias → DDJJ fiscal 2026',
      'VEP por saldo → pagar',
      'Guardar constancia',
    ],
    datos: [
      'Balance impositivo FY25-26',
      'Diferencias temporarias',
      'Clave ARCA',
      'CBU',
    ],
  },
  'iibb-abr': {
    que: 'Presentar y pagar IIBB Santa Cruz de abril 2026 en ASIP.',
    pasos: [
      'Calcular base imponible abr/26 (primas devengadas en SC)',
      'ASIP → IIBB → Declaración mensual 04/2026',
      'Pagar en banco o débito',
      'Guardar constancia',
    ],
    datos: ['Base imponible abr/26', 'CUIT y clave ASIP', 'CBU o efectivo'],
  },
  'iibb-may': {
    que: 'IIBB Santa Cruz mayo 2026.',
    pasos: ['Calcular base may/26', 'ASIP → IIBB → 05/2026', 'Pagar'],
    datos: ['Base may/26', 'Clave ASIP'],
  },
  'iibb-jun': {
    que: 'IIBB Santa Cruz junio 2026.',
    pasos: ['ASIP → IIBB → 06/2026', 'Pagar'],
    datos: ['Base jun/26', 'Clave ASIP'],
  },
  'iibb-jul': {
    que: 'IIBB Santa Cruz julio 2026.',
    pasos: ['ASIP → IIBB → 07/2026', 'Pagar'],
    datos: ['Base jul/26', 'Clave ASIP'],
  },
  'iibb-ago': {
    que: 'IIBB Santa Cruz agosto 2026.',
    pasos: ['ASIP → IIBB → 08/2026', 'Pagar'],
    datos: ['Base ago/26', 'Clave ASIP'],
  },
  'iibb-sep': {
    que: 'IIBB Santa Cruz septiembre 2026.',
    pasos: ['ASIP → IIBB → 09/2026', 'Pagar'],
    datos: ['Base sep/26', 'Clave ASIP'],
  },
  'iibb-oct': {
    que: 'IIBB Santa Cruz octubre 2026.',
    pasos: ['ASIP → IIBB → 10/2026', 'Pagar'],
    datos: ['Base oct/26', 'Clave ASIP'],
  },
  'iibb-nov': {
    que: 'IIBB Santa Cruz noviembre 2026.',
    pasos: ['ASIP → IIBB → 11/2026', 'Pagar'],
    datos: ['Base nov/26', 'Clave ASIP'],
  },
  'igpj-may': {
    que: 'Pagar tasa IGPJ mayo 2026 en ASIP.',
    pasos: [
      'ASIP → IGPJ → Tasa mensual 05/2026',
      'Pagar → guardar comprobante',
    ],
    datos: ['Capital social actualizado', 'Clave ASIP'],
  },
  'igpj-jun': {
    que: 'Tasa IGPJ junio 2026.',
    pasos: ['ASIP → IGPJ → 06/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-jul': {
    que: 'Tasa IGPJ julio 2026.',
    pasos: ['ASIP → IGPJ → 07/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-ago': {
    que: 'Tasa IGPJ agosto 2026.',
    pasos: ['ASIP → IGPJ → 08/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-sep': {
    que: 'Tasa IGPJ septiembre 2026.',
    pasos: ['ASIP → IGPJ → 09/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-oct': {
    que: 'Tasa IGPJ octubre 2026.',
    pasos: ['ASIP → IGPJ → 10/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-nov': {
    que: 'Tasa IGPJ noviembre 2026.',
    pasos: ['ASIP → IGPJ → 11/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
  'igpj-dic': {
    que: 'Tasa IGPJ diciembre 2026.',
    pasos: ['ASIP → IGPJ → 12/2026', 'Pagar'],
    datos: ['Clave ASIP'],
  },
};

const ALL = [
  {
    id: 'eecc-t2',
    cat: 'contable',
    label: 'EECC T2 FY25-26 · Oct–Dic 2025',
    dl: '2026-02-14',
    ref: 'RGAA pto.35 · Res.126/2024',
  },
  {
    id: 'eecc-t3',
    cat: 'contable',
    label: 'EECC T3 FY25-26 · Ene–Mar 2026',
    dl: '2026-05-15',
    ref: 'RGAA pto.35 · Res.126/2024',
  },
  {
    id: 'eecc-t4',
    cat: 'contable',
    label: 'Balance Anual FY25-26 · Jun 2026',
    dl: '2026-08-14',
    ref: 'RGAA pto.35 · Res.126/2024',
  },
  {
    id: 'eecc-t1-27',
    cat: 'contable',
    label: 'EECC T1 FY26-27 · Jul–Sep 2026',
    dl: '2026-11-14',
    ref: 'RGAA pto.35 · Res.126/2024',
  },
  {
    id: 'prod-nov25',
    cat: 'estadistico',
    label: 'Producción Mensual · Nov 2025',
    dl: '2026-01-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-dic25',
    cat: 'estadistico',
    label: 'Producción Mensual · Dic 2025',
    dl: '2026-02-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-ene26',
    cat: 'estadistico',
    label: 'Producción Mensual · Ene 2026',
    dl: '2026-03-17',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-feb26',
    cat: 'estadistico',
    label: 'Producción Mensual · Feb 2026',
    dl: '2026-04-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-mar26',
    cat: 'estadistico',
    label: 'Producción Mensual · Mar 2026',
    dl: '2026-05-15',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-abr26',
    cat: 'estadistico',
    label: 'Producción Mensual · Abr 2026',
    dl: '2026-06-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-may26',
    cat: 'estadistico',
    label: 'Producción Mensual · May 2026',
    dl: '2026-07-15',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-jun26',
    cat: 'estadistico',
    label: 'Producción Mensual · Jun 2026',
    dl: '2026-08-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-jul26',
    cat: 'estadistico',
    label: 'Producción Mensual · Jul 2026',
    dl: '2026-09-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-ago26',
    cat: 'estadistico',
    label: 'Producción Mensual · Ago 2026',
    dl: '2026-10-15',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-sep26',
    cat: 'estadistico',
    label: 'Producción Mensual · Sep 2026',
    dl: '2026-11-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-oct26',
    cat: 'estadistico',
    label: 'Producción Mensual · Oct 2026',
    dl: '2026-12-15',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'prod-nov26',
    cat: 'estadistico',
    label: 'Producción Mensual · Nov 2026',
    dl: '2027-01-14',
    ref: 'RGAA pto.69.1.6',
  },
  {
    id: 'polsin-t2',
    cat: 'estadistico',
    label: 'Pólizas y Siniestros · T2 FY25-26',
    dl: '2026-02-14',
    ref: 'RGAA',
  },
  {
    id: 'polsin-t3',
    cat: 'estadistico',
    label: 'Pólizas y Siniestros · T3 FY25-26',
    dl: '2026-05-15',
    ref: 'RGAA',
  },
  {
    id: 'polsin-t4',
    cat: 'estadistico',
    label: 'Pólizas y Siniestros · Anual FY25-26',
    dl: '2026-08-14',
    ref: 'RGAA',
  },
  {
    id: 'polsin-t1-27',
    cat: 'estadistico',
    label: 'Pólizas y Siniestros · T1 FY26-27',
    dl: '2026-11-14',
    ref: 'RGAA',
  },
  {
    id: 'reaseg',
    cat: 'estadistico',
    label: 'Reaseguros Pasivos y Activos · FY25-26',
    dl: '2026-08-28',
    ref: 'RGAA pto.2.1.1',
  },
  {
    id: 'distgeo',
    cat: 'estadistico',
    label: 'Distribución Geográfica Producción',
    dl: '2026-08-28',
    ref: 'RGAA',
  },
  {
    id: 'canales',
    cat: 'estadistico',
    label: 'Canales de Venta · FY25-26',
    dl: '2026-08-28',
    ref: 'RGAA',
  },
  {
    id: 'personal',
    cat: 'estadistico',
    label: 'Personal · Productores, Agentes y Empleados',
    dl: '2027-01-15',
    ref: 'RGAA',
  },
  {
    id: 'saa-2',
    cat: 'estadistico',
    label: 'Informe SAA · Mar–Abr 2026',
    dl: '2026-05-15',
    ref: 'Res. SSN 37.588',
  },
  {
    id: 'saa-3',
    cat: 'estadistico',
    label: 'Informe SAA · May–Jun 2026',
    dl: '2026-07-15',
    ref: 'Res. SSN 37.588',
  },
  {
    id: 'saa-4',
    cat: 'estadistico',
    label: 'Informe SAA · Jul–Ago 2026',
    dl: '2026-09-15',
    ref: 'Res. SSN 37.588',
  },
  {
    id: 'saa-5',
    cat: 'estadistico',
    label: 'Informe SAA · Sep–Oct 2026',
    dl: '2026-11-15',
    ref: 'Res. SSN 37.588',
  },
  {
    id: 'inv-abr',
    cat: 'inversiones',
    label: 'Stock Inversiones · Abr 2026',
    dl: '2026-05-08',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-may',
    cat: 'inversiones',
    label: 'Stock Inversiones · May 2026',
    dl: '2026-06-05',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-jun',
    cat: 'inversiones',
    label: 'Stock Inversiones · Jun 2026',
    dl: '2026-07-07',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-jul',
    cat: 'inversiones',
    label: 'Stock Inversiones · Jul 2026',
    dl: '2026-08-06',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-ago',
    cat: 'inversiones',
    label: 'Stock Inversiones · Ago 2026',
    dl: '2026-09-07',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-sep',
    cat: 'inversiones',
    label: 'Stock Inversiones · Sep 2026',
    dl: '2026-10-07',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-oct',
    cat: 'inversiones',
    label: 'Stock Inversiones · Oct 2026',
    dl: '2026-11-06',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'inv-nov',
    cat: 'inversiones',
    label: 'Stock Inversiones · Nov 2026',
    dl: '2026-12-07',
    ref: 'Res. 388/2025 · RI · 5° hábil',
  },
  {
    id: 'res-t2',
    cat: 'reservas',
    label: 'DDJJ Reservas · T2',
    dl: '2026-02-14',
    ref: 'RGAA',
  },
  {
    id: 'res-t3',
    cat: 'reservas',
    label: 'DDJJ Reservas · T3',
    dl: '2026-05-15',
    ref: 'RGAA',
  },
  {
    id: 'res-t4',
    cat: 'reservas',
    label: 'DDJJ Reservas · Anual',
    dl: '2026-08-14',
    ref: 'RGAA',
  },
  {
    id: 'res-t1-27',
    cat: 'reservas',
    label: 'DDJJ Reservas · T1 FY26-27',
    dl: '2026-11-14',
    ref: 'RGAA',
  },
  {
    id: 'juicios-t3',
    cat: 'legal',
    label: 'Juicios y Mediaciones · T3 FY25-26',
    dl: '2026-05-10',
    ref: 'Res. SSN 14/2026',
  },
  {
    id: 'juicios-t4',
    cat: 'legal',
    label: 'Juicios y Mediaciones · Anual FY25-26',
    dl: '2026-08-09',
    ref: 'Res. SSN 14/2026',
  },
  {
    id: 'juicios-t1-27',
    cat: 'legal',
    label: 'Juicios y Mediaciones · T1 FY26-27',
    dl: '2026-11-09',
    ref: 'Res. SSN 14/2026',
  },
  {
    id: 'estatutos',
    cat: 'legal',
    label: 'Reforma de Estatutos · Texto ordenado',
    dl: '2026-06-15',
    ref: 'RGAA pto.8',
  },
  {
    id: 'djtu-t3',
    cat: 'contrib',
    label: 'DJTU + ANSV + Bomberil · T3',
    dl: '2026-04-16',
    ref: 'GESTIONAR TU',
  },
  {
    id: 'alsep-t3',
    cat: 'contrib',
    label: 'ALSEP Antilavado · T3',
    dl: '2026-04-16',
    ref: 'RGAA pto.37',
  },
  {
    id: 'djtu-t4',
    cat: 'contrib',
    label: 'DJTU + ANSV + Bomberil · Anual',
    dl: '2026-07-16',
    ref: 'GESTIONAR TU',
  },
  {
    id: 'alsep-t4',
    cat: 'contrib',
    label: 'ALSEP Antilavado · Anual',
    dl: '2026-07-16',
    ref: 'RGAA pto.37',
  },
  {
    id: 'djtu-t1-27',
    cat: 'contrib',
    label: 'DJTU + ANSV + Bomberil · T1 FY26-27',
    dl: '2026-10-16',
    ref: 'GESTIONAR TU',
  },
  {
    id: 'alsep-t1-27',
    cat: 'contrib',
    label: 'ALSEP Antilavado · T1 FY26-27',
    dl: '2026-10-16',
    ref: 'RGAA pto.37',
  },
  {
    id: 'iva-abr',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Abr 2026',
    dl: '2026-05-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iva-may',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · May 2026',
    dl: '2026-06-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iva-jun',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Jun 2026',
    dl: '2026-07-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iva-jul',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Jul 2026',
    dl: '2026-08-24',
    ref: 'ARCA · Term. 4',
    note: '22/8 sáb→24/8',
  },
  {
    id: 'iva-ago',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Ago 2026',
    dl: '2026-09-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iva-sep',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Sep 2026',
    dl: '2026-10-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iva-oct',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Oct 2026',
    dl: '2026-11-23',
    ref: 'ARCA · Term. 4',
    note: '22/11 dom→23/11',
  },
  {
    id: 'iva-nov',
    cat: 'imp_nac',
    label: 'IVA + Libro Digital · Nov 2026',
    dl: '2026-12-22',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'si-abr',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Abr 2026',
    dl: '2026-05-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-may',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · May 2026',
    dl: '2026-06-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-jun',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Jun 2026',
    dl: '2026-07-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-jul',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Jul 2026',
    dl: '2026-08-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-ago',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Ago 2026',
    dl: '2026-09-21',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-sep',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Sep 2026',
    dl: '2026-10-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-oct',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Oct 2026',
    dl: '2026-11-20',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'si-nov',
    cat: 'imp_nac',
    label: 'SICORE Retenciones · Nov 2026',
    dl: '2026-12-18',
    ref: 'ARCA · RG 830/2000',
  },
  {
    id: 'f931-abr',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Abr 2026',
    dl: '2026-05-12',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-may',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · May 2026',
    dl: '2026-06-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-jun',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Jun 2026',
    dl: '2026-07-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-jul',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Jul 2026',
    dl: '2026-08-10',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-ago',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Ago 2026',
    dl: '2026-09-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-sep',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Sep 2026',
    dl: '2026-10-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-oct',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Oct 2026',
    dl: '2026-11-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'f931-nov',
    cat: 'imp_nac',
    label: 'F.931 Cargas Sociales · Nov 2026',
    dl: '2026-12-09',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'gcias-a1',
    cat: 'imp_nac',
    label: 'Ganancias 1° Anticipo FY26-27',
    dl: '2026-08-14',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'gcias-a2',
    cat: 'imp_nac',
    label: 'Ganancias 2° Anticipo FY26-27',
    dl: '2026-10-14',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'gcias-a3',
    cat: 'imp_nac',
    label: 'Ganancias 3° Anticipo FY26-27',
    dl: '2026-12-14',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'gcias-dj',
    cat: 'imp_nac',
    label: 'Ganancias DJ Anual FY2025-2026',
    dl: '2026-11-14',
    ref: 'ARCA · Term. 4',
  },
  {
    id: 'iibb-abr',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Abr 2026',
    dl: '2026-05-20',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-may',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · May 2026',
    dl: '2026-06-22',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-jun',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Jun 2026',
    dl: '2026-07-20',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-jul',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Jul 2026',
    dl: '2026-08-20',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-ago',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Ago 2026',
    dl: '2026-09-21',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-sep',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Sep 2026',
    dl: '2026-10-20',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-oct',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Oct 2026',
    dl: '2026-11-20',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'iibb-nov',
    cat: 'imp_prov',
    label: 'IIBB Santa Cruz · Nov 2026',
    dl: '2026-12-21',
    ref: 'ASIP Santa Cruz',
  },
  {
    id: 'igpj-may',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · May 2026',
    dl: '2026-05-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-jun',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Jun 2026',
    dl: '2026-06-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-jul',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Jul 2026',
    dl: '2026-07-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-ago',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Ago 2026',
    dl: '2026-08-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-sep',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Sep 2026',
    dl: '2026-09-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-oct',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Oct 2026',
    dl: '2026-10-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-nov',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Nov 2026',
    dl: '2026-11-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
  {
    id: 'igpj-dic',
    cat: 'imp_prov',
    label: 'Tasa IGPJ · Dic 2026',
    dl: '2026-12-20',
    ref: 'IGJ Pcia. Santa Cruz',
  },
];

const TRAMITES_DEFAULT = [
  {
    id: 't1',
    ramo: 'Incendio',
    expediente: 'EX-2026-18580775- -APN-GTYN#SSN',
    estado: 'pendiente',
    nota: 'Pendiente info. adicional p/autorizar el ramo',
    fecha: '2026-03-10',
  },
];
const ESTADOS_T = {
  pendiente: {
    label: 'Pendiente',
    color: '#fbbf24',
    bg: '#292207',
    bd: '#78350f',
  },
  presentado: {
    label: 'Presentado',
    color: '#60aaff',
    bg: '#0c1f4a',
    bd: '#1e3a6e',
  },
  aprobado: {
    label: 'Aprobado',
    color: '#4ade80',
    bg: '#052e16',
    bd: '#166534',
  },
  rechazado: {
    label: 'Rechazado',
    color: '#f87171',
    bg: '#2d0000',
    bd: '#7f1d1d',
  },
  observado: {
    label: 'Observado',
    color: '#fb923c',
    bg: '#2c0a00',
    bd: '#9a3412',
  },
};
const CAT_GROUPS = [
  { label: 'SSN · Contable', cats: ['contable'] },
  { label: 'SSN · Estadístico', cats: ['estadistico'] },
  { label: 'SSN · Inversiones', cats: ['inversiones'] },
  { label: 'SSN · Reservas', cats: ['reservas'] },
  { label: 'SSN · Legal', cats: ['legal'] },
  { label: 'SSN · Contribuciones', cats: ['contrib'] },
  { label: 'Impuestos · ARCA', cats: ['imp_nac'] },
  { label: 'Impuestos · Prov.', cats: ['imp_prov'] },
  { label: 'Personalizadas', cats: ['custom'] },
];
const SK = {
  pres: 'pres',
  notes: 'notes',
  assign: 'assign',
  tram: 'tram',
  cust: 'cust',
  team: 'team',
  creds: 'creds',
};
const getStatus = (ev, pres) => {
  if (pres[ev.id]) return 'ok';
  const d = diff(TODAY, ev.dl);
  if (d < 0) return 'vencido';
  if (d === 0) return 'hoy';
  if (d <= 3) return 'critico';
  if (d <= 7) return 'urgente';
  if (d <= 30) return 'proximo';
  return 'futuro';
};

function IsprLogo() {
  return (
    <svg width="130" height="52" viewBox="0 0 260 104" fill="none">
      <path
        d="M8 8 L8 58 C8 80 30 96 50 102 C70 96 92 80 92 58 L92 8 Z"
        fill="#0d2b5e"
        stroke="#4090f0"
        strokeWidth="2.5"
      />
      <path
        d="M14 13 L14 58 C14 77 33 91 50 97 C67 91 86 77 86 58 L86 13 Z"
        fill="#0a2352"
        stroke="#60aaff"
        strokeWidth="1.2"
      />
      <circle cx="50" cy="28" r="7" fill="#f0c040" opacity=".95" />
      {[0, 40, 80, 120, 160, 200, 240, 300].map((a, i) => {
        const r = (a * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={50 + 9 * Math.cos(r)}
            y1={28 + 9 * Math.sin(r)}
            x2={50 + 13 * Math.cos(r)}
            y2={28 + 13 * Math.sin(r)}
            stroke="#f0c040"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        );
      })}
      {[
        [22, 38],
        [19, 50],
        [24, 62],
        [20, 74],
      ].map(([cx, cy], i) => (
        <text
          key={i}
          x={cx}
          y={cy}
          fontSize="10"
          fill="white"
          textAnchor="middle"
          fontFamily="serif"
        >
          ★
        </text>
      ))}
      <path
        d="M30 88 L44 60 L54 72 L62 55 L80 88 Z"
        fill="#1a5fa8"
        opacity=".85"
      />
      <path d="M30 88 L44 60 L54 72 L44 88 Z" fill="#0d3d7a" />
      <path d="M54 72 L62 55 L80 88 L54 88 Z" fill="#0d3d7a" />
      <path d="M44 60 L40 68 L48 68 Z" fill="white" opacity=".9" />
      <path d="M62 55 L58 64 L66 64 Z" fill="white" opacity=".9" />
      <text
        x="105"
        y="44"
        fontSize="22"
        fontWeight="800"
        fontFamily="system-ui,sans-serif"
        fill="#0d2b5e"
        letterSpacing="0.5"
      >
        SANTA CRUZ
      </text>
      <rect x="100" y="52" width="148" height="28" rx="4" fill="#1a5fa8" />
      <text
        x="174"
        y="71"
        fontSize="19"
        fontWeight="800"
        fontFamily="system-ui,sans-serif"
        fill="white"
        textAnchor="middle"
        letterSpacing="2"
      >
        SEGUROS
      </text>
    </svg>
  );
}

export default function App() {
  const [presented, setPresented] = useState({});
  const [notes, setNotes] = useState({});
  const [assignees, setAssignees] = useState({});
  const [tramites, setTramites] = useState(TRAMITES_DEFAULT);
  const [customObs, setCustomObs] = useState([]);
  const [team, setTeam] = useState([]);
  const [creds, setCreds] = useState([]);
  const [syncing, setSyncing] = useState(true);
  const [online, setOnline] = useState(true);
  const [selectedEv, setSelectedEv] = useState(null);
  const [assignPopup, setAssignPopup] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [catF, setCatF] = useState('all');
  const [groupF, setGroupF] = useState('all');
  const [metricF, setMetricF] = useState(null);
  const [openMonths, setOpenMonths] = useState({
    '2026-05': true,
    '2026-06': true,
  });
  const [view, setView] = useState('calendar');
  const [openNotes, setOpenNotes] = useState({});
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [newCustom, setNewCustom] = useState({
    label: '',
    cat: 'custom',
    dl: '',
    ref: '',
  });
  const [showExport, setShowExport] = useState(false);
  const [exportText, setExportText] = useState('');
  const [showAddTram, setShowAddTram] = useState(false);
  const [newTram, setNewTram] = useState({
    ramo: '',
    expediente: '',
    estado: 'pendiente',
    nota: '',
    fecha: TODAY,
  });
  const [editTramId, setEditTramId] = useState(null);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [newMember, setNewMember] = useState('');
  const [showAddCred, setShowAddCred] = useState(false);
  const [newCred, setNewCred] = useState({
    sistema: '',
    url: '',
    usuario: '',
    password: '',
    nota: '',
  });
  const [showPass, setShowPass] = useState({});

  const setters = {
    [SK.pres]: setPresented,
    [SK.notes]: setNotes,
    [SK.assign]: setAssignees,
    [SK.tram]: setTramites,
    [SK.cust]: setCustomObs,
    [SK.team]: setTeam,
    [SK.creds]: setCreds,
  };

  useEffect(() => {
    const loadAll = async () => {
      setSyncing(true);
      const timeout = new Promise((_, rej) =>
        setTimeout(() => rej(new Error('timeout')), 6000)
      );
      try {
        const { data, error } = await Promise.race([
          sb.from('app_state').select('key,value'),
          timeout,
        ]);
        if (error) throw error;
        (data || []).forEach(({ key, value }) => {
          if (setters[key]) setters[key](JSON.parse(value));
        });
        setOnline(true);
      } catch (e) {
        console.error(e.message);
        setOnline(false);
      } finally {
        setSyncing(false);
      }
    };
    loadAll();
    const ch = sb
      .channel('rt')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_state' },
        (p) => {
          if (p.new?.key && setters[p.new.key])
            setters[p.new.key](JSON.parse(p.new.value));
        }
      )
      .subscribe();
    return () => sb.removeChannel(ch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback(async (key, val, setter) => {
    setter(val);
    try {
      await sb
        .from('app_state')
        .upsert({
          key,
          value: JSON.stringify(val),
          updated_at: new Date().toISOString(),
        });
    } catch (e) {
      console.error(e);
    }
  }, []);
  const toggleP = (id) =>
    persist(SK.pres, { ...presented, [id]: !presented[id] }, setPresented);
  const setNote = (id, val) =>
    persist(SK.notes, { ...notes, [id]: val }, setNotes);
  const deleteCust = (id) =>
    persist(
      SK.cust,
      customObs.filter((e) => e.id !== id),
      setCustomObs
    );
  const assignMember = (evId, name) => {
    persist(SK.assign, { ...assignees, [evId]: name }, setAssignees);
    setAssignPopup(null);
  };
  const addMember = () => {
    if (!newMember.trim()) return;
    const next = [...team, newMember.trim()];
    persist(SK.team, next, setTeam);
    setNewMember('');
  };
  const removeMember = (n) =>
    persist(
      SK.team,
      team.filter((m) => m !== n),
      setTeam
    );
  const addCred = () => {
    if (!newCred.sistema.trim()) return;
    const c = {
      ...newCred,
      id: 'cr-' + Date.now(),
      password: enc(newCred.password),
    };
    persist(SK.creds, [...creds, c], setCreds);
    setNewCred({ sistema: '', url: '', usuario: '', password: '', nota: '' });
    setShowAddCred(false);
  };
  const delCred = (id) =>
    persist(
      SK.creds,
      creds.filter((c) => c.id !== id),
      setCreds
    );

  const allObs = [...ALL, ...customObs];
  const statuses = allObs.map((e) => getStatus(e, presented));
  const counts = {
    total: allObs.length,
    ok: statuses.filter((s) => s === 'ok').length,
    vencido: statuses.filter((s) => s === 'vencido' || s === 'hoy').length,
    critico: statuses.filter((s) => s === 'critico').length,
    urgente: statuses.filter((s) => s === 'urgente').length,
    proximo: statuses.filter((s) => s === 'proximo').length,
  };
  const matchSearch = (ev) =>
    !searchQ ||
    ev.label.toLowerCase().includes(searchQ.toLowerCase()) ||
    (ev.ref || '').toLowerCase().includes(searchQ.toLowerCase());
  const filteredByMetric = allObs
    .filter((e, i) => {
      if (!metricF) return true;
      const s = statuses[i];
      if (metricF === 'ok') return s === 'ok';
      if (metricF === 'vencido')
        return (s === 'vencido' || s === 'hoy') && !presented[e.id];
      if (metricF === 'critico') return s === 'critico' && !presented[e.id];
      if (metricF === 'urgente') return s === 'urgente' && !presented[e.id];
      if (metricF === 'proximo') return s === 'proximo' && !presented[e.id];
      return true;
    })
    .filter(matchSearch)
    .sort((a, b) => a.dl.localeCompare(b.dl));
  const filtered = allObs.filter((e) => {
    const isTax = e.cat === 'imp_nac' || e.cat === 'imp_prov';
    if (groupF === 'ssn' && isTax) return false;
    if (groupF === 'impuestos' && !isTax) return false;
    if (catF !== 'all' && e.cat !== catF) return false;
    return matchSearch(e);
  });
  const byMonth = {};
  filtered.forEach((e) => {
    const k = mkKey(e.dl);
    if (!byMonth[k]) byMonth[k] = [];
    byMonth[k].push(e);
  });
  const monthKeys = Object.keys(byMonth).sort();

  const exportSummary = () => {
    const items = allObs
      .filter((_, i) => {
        const s = statuses[i];
        return (
          (s === 'vencido' ||
            s === 'hoy' ||
            s === 'critico' ||
            s === 'urgente') &&
          !presented[allObs[i].id]
        );
      })
      .sort((a, b) => a.dl.localeCompare(b.dl))
      .map((e) => {
        const dL = diff(TODAY, e.dl);
        const a =
          assignees[e.id] && assignees[e.id] !== '—'
            ? ` [${assignees[e.id]}]`
            : '';
        const n = notes[e.id] ? `\n    📌 ${notes[e.id]}` : '';
        return `• ${e.label}${a}\n  Vto: ${fmtL(e.dl)} (${
          dL < 0 ? `VENCIDO hace ${-dL}d` : dL === 0 ? 'HOY' : `en ${dL}d`
        })${n}`;
      });
    setExportText(
      `📋 ISPRO – Pendientes urgentes\n📅 ${fmtL(TODAY)}\n${'─'.repeat(
        42
      )}\n\n${
        items.join('\n\n') || 'Sin pendientes urgentes ✅'
      }\n\n${'─'.repeat(42)}`
    );
    setShowExport(true);
  };
  const addCustom = () => {
    if (!newCustom.label.trim() || !newCustom.dl) return;
    persist(
      SK.cust,
      [...customObs, { ...newCustom, id: 'cust-' + Date.now() }],
      setCustomObs
    );
    setNewCustom({ label: '', cat: 'custom', dl: '', ref: '' });
    setShowAddCustom(false);
  };

  const inp = {
    padding: '6px 10px',
    borderRadius: 7,
    border: `1px solid ${P.border}`,
    background: P.bg3,
    color: P.text,
    fontSize: 12,
    width: '100%',
    outline: 'none',
  };
  const metricCards = [
    {
      key: 'total',
      n: counts.total,
      label: 'Total',
      color: P.text2,
      bg: P.card,
      bd: P.border,
      noClick: true,
    },
    {
      key: 'ok',
      n: counts.ok,
      label: 'Presentadas',
      color: P.green,
      bg: '#052e16',
      bd: P.greenBd,
    },
    {
      key: 'vencido',
      n: counts.vencido,
      label: 'Vencidas',
      color: P.red,
      bg: P.redBg,
      bd: P.redBd,
    },
    {
      key: 'critico',
      n: counts.critico,
      label: 'Esta semana',
      color: '#f87171',
      bg: '#200000',
      bd: '#7f1d1d',
    },
    {
      key: 'urgente',
      n: counts.urgente,
      label: 'Urgentes',
      color: P.yellow,
      bg: P.yellowBg,
      bd: P.yellowBd,
    },
    {
      key: 'proximo',
      n: counts.proximo,
      label: 'Próx. 30d',
      color: P.blue,
      bg: P.blueBg,
      bd: P.blueBd,
    },
  ];
  const METRIC_LABELS = {
    ok: 'Presentadas',
    vencido: 'Vencidas / Hoy',
    critico: 'Esta semana (≤3d)',
    urgente: 'Urgentes (4–7d)',
    proximo: 'Próximos 30d',
  };
  const handleMetric = (key) => {
    if (metricF === key) {
      setMetricF(null);
      setView('calendar');
    } else {
      setMetricF(key);
      setView('filtrado');
    }
  };

  // ── PANEL DETALLE
  const PanelDetalle = () => {
    if (!selectedEv) return null;
    const ev = selectedEv;
    const info = INFO[ev.id];
    const link = LINKS[ev.cat] || { url: '#', site: 'Portal SSN' };
    const cat = CATS[ev.cat] || CATS.custom;
    const dL = diff(TODAY, ev.dl);
    return (
      <>
        <div
          onClick={() => setSelectedEv(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,.35)',
            zIndex: 498,
          }}
        />
        <div
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            width: 390,
            background: P.bg2,
            borderLeft: `1px solid ${P.border}`,
            zIndex: 499,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '-4px 0 32px rgba(0,0,0,.5)',
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderBottom: `1px solid ${P.border}`,
              background: P.bg3,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              <div style={{ flex: 1 }}>
                <span
                  style={{
                    fontSize: 10,
                    background: cat.bg,
                    color: cat.color,
                    padding: '2px 8px',
                    borderRadius: 6,
                    fontWeight: 500,
                  }}
                >
                  {cat.label}
                </span>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: P.text,
                    marginTop: 6,
                    lineHeight: 1.4,
                  }}
                >
                  {ev.label}
                </div>
                <div style={{ fontSize: 11, color: P.text3, marginTop: 3 }}>
                  {ev.ref}
                </div>
              </div>
              <button
                onClick={() => setSelectedEv(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: P.text3,
                  cursor: 'pointer',
                  fontSize: 22,
                  lineHeight: 1,
                  padding: 0,
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 10,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: dL < 0 ? P.red : dL <= 3 ? '#f87171' : P.text,
                }}
              >
                📅 Vto: {fmtL(ev.dl)}
              </span>
              <span
                style={{
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 20,
                  fontWeight: 500,
                  background:
                    dL < 0
                      ? P.redBg
                      : dL <= 3
                      ? '#200000'
                      : dL <= 7
                      ? P.yellowBg
                      : P.blueBg,
                  color:
                    dL < 0
                      ? P.red
                      : dL <= 3
                      ? '#f87171'
                      : dL <= 7
                      ? P.yellow
                      : P.blue,
                  border: `1px solid ${
                    dL < 0
                      ? P.redBd
                      : dL <= 3
                      ? '#7f1d1d'
                      : dL <= 7
                      ? P.yellowBd
                      : P.blueBd
                  }`,
                }}
              >
                {dL < 0
                  ? `Vencido hace ${-dL}d`
                  : dL === 0
                  ? 'Vence HOY'
                  : `${dL} días`}
              </span>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
            {info ? (
              <>
                <div style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: P.text3,
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      marginBottom: 6,
                    }}
                  >
                    ¿Qué hay que hacer?
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: P.text,
                      lineHeight: 1.6,
                      background: P.card,
                      borderRadius: 8,
                      padding: '10px 14px',
                      borderLeft: `3px solid ${cat.dot}`,
                    }}
                  >
                    {info.que}
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: P.text3,
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      marginBottom: 6,
                    }}
                  >
                    Pasos
                  </div>
                  {info.pasos.map((p, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: 10,
                        marginBottom: 8,
                        alignItems: 'flex-start',
                      }}
                    >
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: P.accent,
                          color: 'white',
                          fontSize: 11,
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: P.text2,
                          lineHeight: 1.5,
                          paddingTop: 3,
                        }}
                      >
                        {p}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: P.text3,
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      marginBottom: 6,
                    }}
                  >
                    Datos que necesitás
                  </div>
                  {info.datos.map((d, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: 8,
                        marginBottom: 5,
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{ color: P.green, fontSize: 14, flexShrink: 0 }}
                      >
                        ✓
                      </span>
                      <span style={{ fontSize: 12, color: P.text2 }}>{d}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                style={{
                  fontSize: 13,
                  color: P.text3,
                  textAlign: 'center',
                  padding: '40px 0',
                }}
              >
                Sin instrucciones cargadas.
              </div>
            )}
          </div>
          <div
            style={{
              padding: '14px 20px',
              borderTop: `1px solid ${P.border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              flexShrink: 0,
            }}
          >
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '11px',
                borderRadius: 8,
                background: P.accent,
                color: 'white',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              🌐 Ir a {link.site}
            </a>
            <a
              href={gcal(ev.label, ev.dl, ev.ref)}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '8px',
                borderRadius: 8,
                border: `1px solid ${P.border}`,
                color: P.text2,
                textDecoration: 'none',
                fontSize: 12,
              }}
            >
              📅 Agregar al calendario
            </a>
          </div>
        </div>
      </>
    );
  };

  // ── MODAL EQUIPO
  const TeamModal = () => (
    <>
      <div
        onClick={() => setShowTeamModal(false)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,.5)',
          zIndex: 600,
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          background: P.bg2,
          border: `1px solid ${P.border}`,
          borderRadius: 14,
          padding: 24,
          zIndex: 601,
          width: 360,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 500, color: P.accent2 }}>
            👥 Equipo de trabajo
          </div>
          <button
            onClick={() => setShowTeamModal(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: P.text3,
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            ✕
          </button>
        </div>
        {team.map((m, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 6,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: mColor(m, team),
                color: 'white',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {m.substring(0, 2).toUpperCase()}
            </div>
            <span style={{ flex: 1, fontSize: 13, color: P.text }}>{m}</span>
            <button
              onClick={() => removeMember(m)}
              style={{
                background: 'transparent',
                border: 'none',
                color: P.red,
                cursor: 'pointer',
                fontSize: 12,
                opacity: 0.7,
              }}
            >
              ✕
            </button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <input
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMember()}
            placeholder="Nombre del miembro..."
            style={{ ...inp, flex: 1 }}
          />
          <button
            onClick={addMember}
            style={{
              padding: '6px 14px',
              borderRadius: 7,
              background: P.accent,
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 500,
              flexShrink: 0,
            }}
          >
            +
          </button>
        </div>
        <div style={{ fontSize: 10, color: P.text3, marginTop: 8 }}>
          El equipo es compartido y visible para todos.
        </div>
      </div>
    </>
  );

  // ── ROW
  const ObRow = ({ ev }) => {
    const dL = diff(TODAY, ev.dl);
    const cat = CATS[ev.cat] || CATS.custom;
    const assign = assignees[ev.id] || '';
    const noteOpen = !!openNotes[ev.id];
    const isVenc = (dL < 0 || dL <= 3) && !presented[ev.id];
    const handleRowClick = (e) => {
      if (
        e.target.type === 'checkbox' ||
        e.target.tagName === 'A' ||
        e.target.closest('button') ||
        e.target.closest('a')
      )
        return;
      setSelectedEv(ev);
    };
    return (
      <div style={{ position: 'relative' }}>
        <div
          onClick={handleRowClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 8px',
            borderRadius: 8,
            marginBottom: noteOpen ? 0 : 2,
            cursor: 'pointer',
            background: presented[ev.id]
              ? 'rgba(74,222,128,.07)'
              : isVenc
              ? 'rgba(239,68,68,.05)'
              : 'transparent',
          }}
        >
          <input
            type="checkbox"
            checked={!!presented[ev.id]}
            onChange={() => toggleP(ev.id)}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 14,
              height: 14,
              accentColor: cat.dot,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          />
          {/* Badge responsable — clic abre dropdown */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAssignPopup(assignPopup === ev.id ? null : ev.id);
            }}
            title="Asignar responsable"
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: `1.5px solid ${assign ? mColor(assign, team) : P.border}`,
              cursor: 'pointer',
              flexShrink: 0,
              background: assign ? mColor(assign, team) : 'transparent',
              color: assign ? 'white' : P.text3,
              fontSize: 8,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
            }}
          >
            {assign ? assign.substring(0, 2).toUpperCase() : '?'}
          </button>
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: cat.dot,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                fontSize: 13,
                color: presented[ev.id] ? P.text3 : P.text,
                textDecoration: presented[ev.id] ? 'line-through' : 'none',
              }}
            >
              {ev.label}
            </span>
            <span style={{ fontSize: 10, color: P.text3, marginLeft: 8 }}>
              {ev.ref}
            </span>
            {ev.note && (
              <span
                style={{
                  fontSize: 10,
                  color: P.yellow,
                  marginLeft: 6,
                  fontStyle: 'italic',
                }}
              >
                {ev.note}
              </span>
            )}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              flexShrink: 0,
            }}
          >
            <div style={{ textAlign: 'right', minWidth: 48 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: dL < 0 ? P.red : dL <= 3 ? P.red : P.text,
                }}
              >
                {fmt(ev.dl)}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: dL < 0 ? P.red : dL <= 3 ? P.red : P.text3,
                }}
              >
                {dL < 0 ? `hace ${-dL}d` : dL === 0 ? 'hoy' : `${dL}d`}
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenNotes((o) => ({ ...o, [ev.id]: !o[ev.id] }));
              }}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: notes[ev.id] ? P.accent2 : P.text3,
                fontSize: 13,
                padding: 2,
              }}
            >
              📝
            </button>
            <a
              href={gcal(ev.label, ev.dl, ev.ref)}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{ color: P.text3, fontSize: 13, textDecoration: 'none' }}
            >
              📅
            </a>
            {ev.id && ev.id.startsWith('cust-') && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCust(ev.id);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: P.red,
                  fontSize: 12,
                  padding: 2,
                  opacity: 0.7,
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        {/* Dropdown asignación */}
        {assignPopup === ev.id && (
          <div
            style={{
              position: 'absolute',
              top: 34,
              left: 30,
              background: P.bg2,
              border: `1px solid ${P.border}`,
              borderRadius: 10,
              padding: 8,
              zIndex: 200,
              minWidth: 180,
              boxShadow: '0 4px 20px rgba(0,0,0,.4)',
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: P.text3,
                marginBottom: 6,
                padding: '0 4px',
              }}
            >
              Asignar responsable
            </div>
            {team.length === 0 && (
              <div
                style={{
                  fontSize: 11,
                  color: P.text3,
                  padding: '4px',
                  marginBottom: 4,
                }}
              >
                Sin miembros — agregá en 👥 Equipo
              </div>
            )}
            {['', ...team].map((m) => (
              <div
                key={m}
                onClick={() => assignMember(ev.id, m)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 8px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  background:
                    assign === m ? 'rgba(64,144,240,.15)' : 'transparent',
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: m ? mColor(m, team) : '#475569',
                    color: 'white',
                    fontSize: 8,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {m ? m.substring(0, 2).toUpperCase() : '—'}
                </div>
                <span style={{ fontSize: 12, color: P.text }}>
                  {m || 'Sin asignar'}
                </span>
                {assign === m && (
                  <span
                    style={{ marginLeft: 'auto', color: P.green, fontSize: 12 }}
                  >
                    ✓
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
        {noteOpen && (
          <div style={{ padding: '3px 8px 8px 52px', marginBottom: 2 }}>
            <textarea
              value={notes[ev.id] || ''}
              onChange={(e) => setNote(ev.id, e.target.value)}
              placeholder="Nota del equipo..."
              rows={2}
              style={{
                ...inp,
                resize: 'vertical',
                fontFamily: 'system-ui',
                lineHeight: 1.5,
              }}
            />
          </div>
        )}
      </div>
    );
  };

  const MonthBlock = ({ mk_ }) => {
    const [, mo] = mk_.split('-');
    const events = [...byMonth[mk_]].sort((a, b) => a.dl.localeCompare(b.dl));
    const isOpen = !!openMonths[mk_];
    const isCurrent = mk_ === TODAY.substring(0, 7);
    const isPast = mk_ < TODAY.substring(0, 7);
    const nV = events.filter((e) => !presented[e.id] && e.dl < TODAY).length;
    const nC = events.filter(
      (e) =>
        !presented[e.id] && diff(TODAY, e.dl) >= 0 && diff(TODAY, e.dl) <= 3
    ).length;
    return (
      <div
        style={{
          background: P.card,
          borderRadius: 12,
          border: `1px solid ${isCurrent ? P.accent : P.border}`,
          marginBottom: 8,
          overflow: 'hidden',
        }}
      >
        <div
          onClick={() => setOpenMonths((o) => ({ ...o, [mk_]: !o[mk_] }))}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '11px 18px',
            cursor: 'pointer',
            background: isCurrent ? P.bg3 : isPast ? 'rgba(0,0,0,.15)' : P.card,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: isCurrent ? P.accent2 : isPast ? P.text3 : P.text,
              }}
            >
              {MN[+mo]} {mk_.split('-')[0]}
            </span>
            {isCurrent && (
              <span
                style={{
                  fontSize: 10,
                  background: P.accent,
                  color: 'white',
                  padding: '1px 7px',
                  borderRadius: 20,
                }}
              >
                Mes actual
              </span>
            )}
            {nV > 0 && (
              <span
                style={{
                  fontSize: 10,
                  background: P.redBg,
                  color: P.red,
                  padding: '1px 7px',
                  borderRadius: 20,
                  border: `1px solid ${P.redBd}`,
                }}
              >
                {nV} vencida{nV > 1 ? 's' : ''}
              </span>
            )}
            {nC > 0 && (
              <span
                style={{
                  fontSize: 10,
                  background: '#200000',
                  color: '#f87171',
                  padding: '1px 7px',
                  borderRadius: 20,
                  border: '1px solid #7f1d1d',
                }}
              >
                {nC} esta sem.
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: P.text3 }}>
              {events.length} oblig.
            </span>
            <span style={{ color: P.text3 }}>{isOpen ? '▲' : '▼'}</span>
          </div>
        </div>
        {isOpen && (
          <div style={{ padding: '6px 12px 12px' }}>
            {CAT_GROUPS.map((grp) => {
              const grpEvs = events.filter((e) => grp.cats.includes(e.cat));
              if (!grpEvs.length) return null;
              const done = grpEvs.filter((e) => presented[e.id]).length;
              const pct = Math.round((done / grpEvs.length) * 100);
              return (
                <div key={grp.label}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 8px 3px',
                      borderBottom: `1px solid ${P.border2}`,
                      marginBottom: 3,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        color: P.text3,
                        textTransform: 'uppercase',
                        letterSpacing: '.07em',
                        flex: 1,
                      }}
                    >
                      {grp.label}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        color: done === grpEvs.length ? P.green : P.text3,
                      }}
                    >
                      {done}/{grpEvs.length}
                    </span>
                    <div
                      style={{
                        width: 52,
                        height: 4,
                        borderRadius: 4,
                        background: 'rgba(255,255,255,.1)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 4,
                          transition: 'width .3s',
                          background:
                            done === grpEvs.length ? P.green : P.accent,
                        }}
                      />
                    </div>
                  </div>
                  {grpEvs.map((ev) => (
                    <ObRow key={ev.id} ev={ev} />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const ExportModal = () => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
      try {
        const ta = document.getElementById('exp-ta');
        ta.select();
        ta.setSelectionRange(0, 99999);
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    };
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,.7)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <div
          style={{
            background: P.bg2,
            border: `1px solid ${P.border}`,
            borderRadius: 14,
            padding: 20,
            width: '100%',
            maxWidth: 540,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 500, color: P.accent2 }}>
              📤 Resumen de pendientes
            </div>
            <button
              onClick={() => setShowExport(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: P.text3,
                cursor: 'pointer',
                fontSize: 18,
              }}
            >
              ✕
            </button>
          </div>
          <textarea
            id="exp-ta"
            readOnly
            value={exportText}
            rows={12}
            style={{
              ...inp,
              resize: 'none',
              fontFamily: 'monospace',
              fontSize: 11,
              lineHeight: 1.6,
            }}
            onClick={(e) => e.target.select()}
          />
          <div
            style={{
              display: 'flex',
              gap: 8,
              marginTop: 10,
              justifyContent: 'flex-end',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 11, color: P.text3, flex: 1 }}>
              Clic en el texto → Ctrl+C
            </span>
            <button
              onClick={copy}
              style={{
                padding: '7px 18px',
                borderRadius: 8,
                background: copied ? P.greenBg : P.accent,
                color: copied ? P.green : 'white',
                border: copied ? `1px solid ${P.greenBd}` : 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {copied ? '✓ Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        fontFamily: 'system-ui,-apple-system,sans-serif',
        background: P.bg,
        minHeight: '100vh',
        padding: 20,
        color: P.text,
      }}
      onClick={() => assignPopup && setAssignPopup(null)}
    >
      {showExport && <ExportModal />}
      {selectedEv && <PanelDetalle />}
      {showTeamModal && <TeamModal />}

      {/* HEADER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
          gap: 12,
          background: `linear-gradient(135deg,${P.bg2},${P.bg3})`,
          borderRadius: 14,
          padding: '14px 20px',
          border: `1px solid ${P.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <IsprLogo />
          <div>
            <div style={{ fontSize: 10, color: P.text3 }}>
              CUIT {CUIT} · Ej. fiscal jul–jun · Hoy {fmtL(TODAY)}
            </div>
            <div
              style={{
                fontSize: 10,
                marginTop: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: online ? P.green : P.red,
                  display: 'inline-block',
                }}
              />
              <span style={{ color: online ? P.green : P.red }}>
                {syncing
                  ? 'Sincronizando...'
                  : online
                  ? '🟢 En línea · tiempo real'
                  : '🔴 Sin conexión'}
              </span>
            </div>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => setShowTeamModal(true)}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: `1px solid ${P.border}`,
              background: 'transparent',
              color: P.text2,
              cursor: 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            👥 Equipo{' '}
            {team.length > 0 && (
              <span
                style={{
                  background: P.accent,
                  color: 'white',
                  borderRadius: 20,
                  padding: '1px 6px',
                  fontSize: 10,
                }}
              >
                {team.length}
              </span>
            )}
          </button>
          {[
            ['calendar', '📅 Calendario'],
            ['tramites', '📂 Trámites SSN'],
            ['credenciales', '🔑 Credenciales'],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => {
                setView(k);
                setMetricF(null);
              }}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: `1px solid ${view === k ? P.accent : P.border}`,
                background: view === k ? P.accent : 'transparent',
                color: view === k ? 'white' : P.text2,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {l}
              {k === 'tramites' &&
                tramites.filter(
                  (t) => t.estado === 'pendiente' || t.estado === 'observado'
                ).length > 0 && (
                  <span
                    style={{
                      marginLeft: 5,
                      background: '#f59e0b',
                      color: '#000',
                      borderRadius: 20,
                      padding: '1px 5px',
                      fontSize: 10,
                    }}
                  >
                    {
                      tramites.filter(
                        (t) =>
                          t.estado === 'pendiente' || t.estado === 'observado'
                      ).length
                    }
                  </span>
                )}
            </button>
          ))}
        </div>
      </div>

      {/* MÉTRICAS */}
      {(view === 'calendar' || view === 'filtrado') && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6,1fr)',
            gap: 8,
            marginBottom: 12,
          }}
        >
          {metricCards.map((x) => (
            <div
              key={x.key}
              onClick={x.noClick ? undefined : () => handleMetric(x.key)}
              style={{
                background: metricF === x.key ? x.bg : P.card,
                border: `1px solid ${metricF === x.key ? x.bd : P.border}`,
                borderRadius: 10,
                padding: '11px 8px',
                textAlign: 'center',
                cursor: x.noClick ? 'default' : 'pointer',
                transition: 'all .15s',
                outline: metricF === x.key ? `2px solid ${x.color}` : 'none',
                transform: metricF === x.key ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 600,
                  color: x.color,
                  lineHeight: 1,
                }}
              >
                {x.n}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: x.color,
                  marginTop: 3,
                  opacity: 0.85,
                }}
              >
                {x.label}
              </div>
              {!x.noClick && (
                <div style={{ fontSize: 9, color: P.text3, marginTop: 2 }}>
                  {metricF === x.key ? '✕ limpiar' : '▼ ver'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* FILTROS */}
      {(view === 'calendar' || view === 'filtrado') && (
        <div
          style={{
            display: 'flex',
            gap: 6,
            marginBottom: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <span
              style={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                color: P.text3,
                fontSize: 11,
                pointerEvents: 'none',
              }}
            >
              🔍
            </span>
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Buscar..."
              style={{ ...inp, width: 160, paddingLeft: 26 }}
            />
          </div>
          <span style={{ color: P.border, alignSelf: 'center' }}>|</span>
          {[
            ['all', 'Todo'],
            ['ssn', 'SSN'],
            ['impuestos', 'Impuestos'],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setGroupF(k)}
              style={{
                padding: '4px 12px',
                borderRadius: 20,
                border: `1px solid ${groupF === k ? P.accent : P.border}`,
                background: groupF === k ? P.accent : 'transparent',
                color: groupF === k ? 'white' : P.text2,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: groupF === k ? 500 : 400,
              }}
            >
              {l}
            </button>
          ))}
          <span style={{ color: P.border, alignSelf: 'center' }}>|</span>
          <button
            onClick={() => setCatF('all')}
            style={{
              padding: '4px 10px',
              borderRadius: 20,
              border: `1px solid ${catF === 'all' ? P.accent2 : P.border}`,
              background: catF === 'all' ? P.card : 'transparent',
              color: catF === 'all' ? P.accent2 : P.text3,
              cursor: 'pointer',
              fontSize: 11,
            }}
          >
            Todas
          </button>
          {Object.entries(CATS)
            .filter(([k]) => k !== 'custom')
            .map(([k, v]) => (
              <button
                key={k}
                onClick={() => setCatF(k)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 20,
                  border: `1px solid ${catF === k ? v.dot : P.border}`,
                  background: catF === k ? v.bg : 'transparent',
                  color: catF === k ? v.color : P.text3,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: catF === k ? 500 : 400,
                }}
              >
                {v.label}
              </button>
            ))}
          <span style={{ color: P.border, alignSelf: 'center' }}>|</span>
          <button
            onClick={exportSummary}
            style={{
              padding: '5px 12px',
              borderRadius: 8,
              border: `1px solid ${P.greenBd}`,
              background: 'transparent',
              color: P.green,
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 500,
            }}
          >
            📤 Exportar
          </button>
          <button
            onClick={() => setShowAddCustom((v) => !v)}
            style={{
              padding: '5px 12px',
              borderRadius: 8,
              border: `1px solid ${showAddCustom ? P.accent : P.border}`,
              background: showAddCustom
                ? 'rgba(64,144,240,.15)'
                : 'transparent',
              color: showAddCustom ? P.accent : P.text2,
              cursor: 'pointer',
              fontSize: 11,
            }}
          >
            {showAddCustom ? '✕ Cancelar' : '+ Obligación propia'}
          </button>
        </div>
      )}

      {showAddCustom && (view === 'calendar' || view === 'filtrado') && (
        <div
          style={{
            background: P.bg3,
            border: `1px solid ${P.accent}`,
            borderRadius: 10,
            padding: 14,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <div>
              <label
                style={{
                  fontSize: 10,
                  color: P.text3,
                  display: 'block',
                  marginBottom: 3,
                }}
              >
                Descripción *
              </label>
              <input
                style={inp}
                value={newCustom.label}
                onChange={(e) =>
                  setNewCustom((v) => ({ ...v, label: e.target.value }))
                }
                placeholder="ej. Auditoría interna"
              />
            </div>
            <div>
              <label
                style={{
                  fontSize: 10,
                  color: P.text3,
                  display: 'block',
                  marginBottom: 3,
                }}
              >
                Categoría
              </label>
              <select
                style={inp}
                value={newCustom.cat}
                onChange={(e) =>
                  setNewCustom((v) => ({ ...v, cat: e.target.value }))
                }
              >
                {Object.entries(CATS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{
                  fontSize: 10,
                  color: P.text3,
                  display: 'block',
                  marginBottom: 3,
                }}
              >
                Vencimiento *
              </label>
              <input
                type="date"
                style={inp}
                value={newCustom.dl}
                onChange={(e) =>
                  setNewCustom((v) => ({ ...v, dl: e.target.value }))
                }
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  fontSize: 10,
                  color: P.text3,
                  display: 'block',
                  marginBottom: 3,
                }}
              >
                Referencia
              </label>
              <input
                style={inp}
                value={newCustom.ref}
                onChange={(e) =>
                  setNewCustom((v) => ({ ...v, ref: e.target.value }))
                }
                placeholder="ej. Res. interna 001/2026"
              />
            </div>
            <button
              onClick={addCustom}
              style={{
                padding: '7px 18px',
                borderRadius: 8,
                background: P.accent,
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {view === 'filtrado' && metricF && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 500, color: P.accent2 }}>
              {METRIC_LABELS[metricF]}{' '}
              <span style={{ color: P.text3, fontSize: 12 }}>
                · {filteredByMetric.length} obligaciones
              </span>
            </div>
            <button
              onClick={() => {
                setMetricF(null);
                setView('calendar');
              }}
              style={{
                padding: '5px 12px',
                borderRadius: 8,
                border: `1px solid ${P.border}`,
                background: 'transparent',
                color: P.text2,
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              ✕ Volver
            </button>
          </div>
          {filteredByMetric.length === 0 ? (
            <div
              style={{
                background: P.card,
                borderRadius: 12,
                border: `1px solid ${P.border}`,
                padding: 40,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 15, color: P.green }}>
                Sin obligaciones en esta categoría
              </div>
            </div>
          ) : (
            <div
              style={{
                background: P.card,
                borderRadius: 12,
                border: `1px solid ${P.border}`,
                padding: '6px 12px 12px',
              }}
            >
              {filteredByMetric.map((ev) => (
                <ObRow key={ev.id} ev={ev} />
              ))}
            </div>
          )}
        </div>
      )}

      {view === 'calendar' &&
        monthKeys.map((mk_) => <MonthBlock key={mk_} mk_={mk_} />)}

      {/* TRÁMITES */}
      {view === 'tramites' && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 500, color: P.accent2 }}>
                Trámites ante la SSN
              </div>
              <div style={{ fontSize: 11, color: P.text3 }}>
                Compartido con el equipo
              </div>
            </div>
            <button
              onClick={() => setShowAddTram((v) => !v)}
              style={{
                padding: '7px 16px',
                borderRadius: 8,
                border: `1px solid ${P.accent}`,
                background: showAddTram ? P.accent : 'transparent',
                color: showAddTram ? 'white' : P.accent,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {showAddTram ? '✕ Cancelar' : '+ Agregar trámite'}
            </button>
          </div>
          {showAddTram && (
            <div
              style={{
                background: P.bg3,
                border: `1px solid ${P.accent}`,
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Ramo *
                  </label>
                  <input
                    style={inp}
                    value={newTram.ramo}
                    onChange={(e) =>
                      setNewTram((v) => ({ ...v, ramo: e.target.value }))
                    }
                    placeholder="ej. Autorización ramo Incendio"
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Nº Expediente
                  </label>
                  <input
                    style={inp}
                    value={newTram.expediente}
                    onChange={(e) =>
                      setNewTram((v) => ({ ...v, expediente: e.target.value }))
                    }
                    placeholder="EX-2026-..."
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Estado
                  </label>
                  <select
                    style={inp}
                    value={newTram.estado}
                    onChange={(e) =>
                      setNewTram((v) => ({ ...v, estado: e.target.value }))
                    }
                  >
                    {Object.entries(ESTADOS_T).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Fecha inicio
                  </label>
                  <input
                    type="date"
                    style={inp}
                    value={newTram.fecha}
                    onChange={(e) =>
                      setNewTram((v) => ({ ...v, fecha: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <label
                  style={{
                    fontSize: 11,
                    color: P.text3,
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Nota
                </label>
                <input
                  style={inp}
                  value={newTram.nota}
                  onChange={(e) =>
                    setNewTram((v) => ({ ...v, nota: e.target.value }))
                  }
                  placeholder="ej. Pendiente presentar balances"
                />
              </div>
              <button
                onClick={() => {
                  if (!newTram.ramo.trim()) return;
                  persist(
                    SK.tram,
                    [...tramites, { ...newTram, id: 't' + Date.now() }],
                    setTramites
                  );
                  setShowAddTram(false);
                  setNewTram({
                    ramo: '',
                    expediente: '',
                    estado: 'pendiente',
                    nota: '',
                    fecha: TODAY,
                  });
                }}
                style={{
                  padding: '7px 20px',
                  borderRadius: 8,
                  background: P.accent,
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Guardar
              </button>
            </div>
          )}
          {tramites.length === 0 ? (
            <div
              style={{
                background: P.card,
                borderRadius: 12,
                border: `1px solid ${P.border}`,
                padding: 40,
                textAlign: 'center',
                color: P.text3,
              }}
            >
              Sin trámites registrados.
            </div>
          ) : (
            tramites.map((t) => {
              const es = ESTADOS_T[t.estado] || ESTADOS_T.pendiente;
              const isEdit = editTramId === t.id;
              return (
                <div
                  key={t.id}
                  style={{
                    background: P.card,
                    borderRadius: 10,
                    border: `1px solid ${es.bd}`,
                    borderLeft: `4px solid ${es.color}`,
                    padding: '12px 16px',
                    marginBottom: 8,
                  }}
                >
                  {isEdit ? (
                    <div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: 8,
                          marginBottom: 8,
                        }}
                      >
                        <div>
                          <label
                            style={{
                              fontSize: 10,
                              color: P.text3,
                              display: 'block',
                              marginBottom: 3,
                            }}
                          >
                            Ramo
                          </label>
                          <input
                            style={inp}
                            value={t.ramo}
                            onChange={(e) =>
                              persist(
                                SK.tram,
                                tramites.map((x) =>
                                  x.id === t.id
                                    ? { ...x, ramo: e.target.value }
                                    : x
                                ),
                                setTramites
                              )
                            }
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              fontSize: 10,
                              color: P.text3,
                              display: 'block',
                              marginBottom: 3,
                            }}
                          >
                            Expediente
                          </label>
                          <input
                            style={inp}
                            value={t.expediente}
                            onChange={(e) =>
                              persist(
                                SK.tram,
                                tramites.map((x) =>
                                  x.id === t.id
                                    ? { ...x, expediente: e.target.value }
                                    : x
                                ),
                                setTramites
                              )
                            }
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              fontSize: 10,
                              color: P.text3,
                              display: 'block',
                              marginBottom: 3,
                            }}
                          >
                            Estado
                          </label>
                          <select
                            style={inp}
                            value={t.estado}
                            onChange={(e) =>
                              persist(
                                SK.tram,
                                tramites.map((x) =>
                                  x.id === t.id
                                    ? { ...x, estado: e.target.value }
                                    : x
                                ),
                                setTramites
                              )
                            }
                          >
                            {Object.entries(ESTADOS_T).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            style={{
                              fontSize: 10,
                              color: P.text3,
                              display: 'block',
                              marginBottom: 3,
                            }}
                          >
                            Fecha
                          </label>
                          <input
                            type="date"
                            style={inp}
                            value={t.fecha}
                            onChange={(e) =>
                              persist(
                                SK.tram,
                                tramites.map((x) =>
                                  x.id === t.id
                                    ? { ...x, fecha: e.target.value }
                                    : x
                                ),
                                setTramites
                              )
                            }
                          />
                        </div>
                      </div>
                      <div style={{ marginBottom: 8 }}>
                        <input
                          style={inp}
                          value={t.nota}
                          onChange={(e) =>
                            persist(
                              SK.tram,
                              tramites.map((x) =>
                                x.id === t.id
                                  ? { ...x, nota: e.target.value }
                                  : x
                              ),
                              setTramites
                            )
                          }
                          placeholder="Nota..."
                        />
                      </div>
                      <button
                        onClick={() => setEditTramId(null)}
                        style={{
                          padding: '5px 14px',
                          borderRadius: 7,
                          background: P.accent,
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 11,
                        }}
                      >
                        Listo
                      </button>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 10,
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 4,
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: P.text,
                            }}
                          >
                            {t.ramo}
                          </span>
                          <span
                            style={{
                              fontSize: 10,
                              background: es.bg,
                              color: es.color,
                              border: `1px solid ${es.bd}`,
                              padding: '2px 8px',
                              borderRadius: 8,
                              fontWeight: 500,
                            }}
                          >
                            {es.label}
                          </span>
                        </div>
                        {t.expediente && (
                          <div
                            style={{
                              fontSize: 11,
                              color: P.accent3,
                              fontFamily: 'monospace',
                              marginBottom: 3,
                            }}
                          >
                            📄 {t.expediente}
                          </div>
                        )}
                        {t.nota && (
                          <div style={{ fontSize: 11, color: P.text2 }}>
                            {t.nota}
                          </div>
                        )}
                        {t.fecha && (
                          <div
                            style={{
                              fontSize: 10,
                              color: P.text3,
                              marginTop: 3,
                            }}
                          >
                            Iniciado: {fmtL(t.fecha)}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button
                          onClick={() => setEditTramId(t.id)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 7,
                            background: 'transparent',
                            border: `1px solid ${P.border}`,
                            color: P.text3,
                            cursor: 'pointer',
                            fontSize: 11,
                          }}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() =>
                            persist(
                              SK.tram,
                              tramites.filter((x) => x.id !== t.id),
                              setTramites
                            )
                          }
                          style={{
                            padding: '5px 10px',
                            borderRadius: 7,
                            background: 'transparent',
                            border: `1px solid ${P.redBd}`,
                            color: P.red,
                            cursor: 'pointer',
                            fontSize: 11,
                          }}
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div
            style={{
              background: P.bg3,
              border: `1px solid ${P.border}`,
              borderRadius: 10,
              padding: '11px 16px',
              marginTop: 8,
              fontSize: 11,
              color: P.text3,
            }}
          >
            💡 Consultar:{' '}
            <a
              href="https://tramitesadistancia.gob.ar"
              target="_blank"
              rel="noreferrer"
              style={{ color: P.accent2 }}
            >
              tramitesadistancia.gob.ar
            </a>{' '}
            con CUIT y clave fiscal.
          </div>
        </div>
      )}

      {/* CREDENCIALES */}
      {view === 'credenciales' && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 500, color: P.accent2 }}>
                🔑 Credenciales de acceso
              </div>
              <div style={{ fontSize: 11, color: P.text3 }}>
                Guardado cifrado en Supabase · compartido con el equipo
              </div>
            </div>
            <button
              onClick={() => setShowAddCred((v) => !v)}
              style={{
                padding: '7px 16px',
                borderRadius: 8,
                border: `1px solid ${P.accent}`,
                background: showAddCred ? P.accent : 'transparent',
                color: showAddCred ? 'white' : P.accent,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {showAddCred ? '✕ Cancelar' : '+ Agregar credencial'}
            </button>
          </div>
          {/* Aviso seguridad */}
          <div
            style={{
              background: '#1a2a10',
              border: '1px solid #4a7a20',
              borderRadius: 8,
              padding: '8px 14px',
              marginBottom: 12,
              fontSize: 11,
              color: '#90d050',
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <span style={{ flexShrink: 0 }}>⚠️</span>
            <span>
              Las contraseñas se almacenan con codificación base64. Para uso
              interno del equipo es aceptable, pero no reemplaza a un gestor de
              contraseñas profesional (Bitwarden, 1Password, etc.).
            </span>
          </div>
          {showAddCred && (
            <div
              style={{
                background: P.bg3,
                border: `1px solid ${P.accent}`,
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Sistema / Nombre *
                  </label>
                  <input
                    style={inp}
                    value={newCred.sistema}
                    onChange={(e) =>
                      setNewCred((v) => ({ ...v, sistema: e.target.value }))
                    }
                    placeholder="ej. SINENSUP, ARCA, ASIP"
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    URL
                  </label>
                  <input
                    style={inp}
                    value={newCred.url}
                    onChange={(e) =>
                      setNewCred((v) => ({ ...v, url: e.target.value }))
                    }
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Usuario / CUIT
                  </label>
                  <input
                    style={inp}
                    value={newCred.usuario}
                    onChange={(e) =>
                      setNewCred((v) => ({ ...v, usuario: e.target.value }))
                    }
                    placeholder="ej. 33-71819294-9"
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: P.text3,
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Contraseña / Token
                  </label>
                  <input
                    type="password"
                    style={inp}
                    value={newCred.password}
                    onChange={(e) =>
                      setNewCred((v) => ({ ...v, password: e.target.value }))
                    }
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <label
                  style={{
                    fontSize: 11,
                    color: P.text3,
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Nota adicional
                </label>
                <input
                  style={inp}
                  value={newCred.nota}
                  onChange={(e) =>
                    setNewCred((v) => ({ ...v, nota: e.target.value }))
                  }
                  placeholder="ej. Renovar cada 6 meses · Token vence 12/2026"
                />
              </div>
              <button
                onClick={addCred}
                style={{
                  padding: '7px 20px',
                  borderRadius: 8,
                  background: P.accent,
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Guardar
              </button>
            </div>
          )}
          {creds.length === 0 ? (
            <div
              style={{
                background: P.card,
                borderRadius: 12,
                border: `1px solid ${P.border}`,
                padding: 40,
                textAlign: 'center',
                color: P.text3,
              }}
            >
              Sin credenciales guardadas. Agregá con el botón de arriba.
            </div>
          ) : (
            creds.map((c) => (
              <div
                key={c.id}
                style={{
                  background: P.card,
                  borderRadius: 10,
                  border: `1px solid ${P.border}`,
                  borderLeft: `4px solid ${P.accent}`,
                  padding: '12px 16px',
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 6,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{ fontSize: 14, fontWeight: 600, color: P.text }}
                      >
                        🔐 {c.sistema}
                      </span>
                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            fontSize: 11,
                            color: P.accent2,
                            textDecoration: 'none',
                          }}
                        >
                          🌐 {c.url}
                        </a>
                      )}
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 6,
                      }}
                    >
                      {c.usuario && (
                        <div style={{ fontSize: 12, color: P.text2 }}>
                          <span style={{ color: P.text3 }}>Usuario: </span>
                          {c.usuario}
                        </div>
                      )}
                      <div
                        style={{
                          fontSize: 12,
                          color: P.text2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ color: P.text3 }}>Contraseña: </span>
                        <span style={{ fontFamily: 'monospace' }}>
                          {showPass[c.id] ? dec(c.password) : '••••••••'}
                        </span>
                        <button
                          onClick={() =>
                            setShowPass((s) => ({ ...s, [c.id]: !s[c.id] }))
                          }
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: P.text3,
                            fontSize: 11,
                            padding: 0,
                          }}
                        >
                          {showPass[c.id] ? '🙈' : '👁'}
                        </button>
                      </div>
                    </div>
                    {c.nota && (
                      <div
                        style={{ fontSize: 11, color: P.text3, marginTop: 4 }}
                      >
                        {c.nota}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => delCred(c.id)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 7,
                      background: 'transparent',
                      border: `1px solid ${P.redBd}`,
                      color: P.red,
                      cursor: 'pointer',
                      fontSize: 11,
                      flexShrink: 0,
                    }}
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div
        style={{
          marginTop: 12,
          padding: '8px 0',
          borderTop: `1px solid ${P.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 10,
          color: P.text3,
          flexWrap: 'wrap',
          gap: 4,
        }}
      >
        <span>
          SINENSUP · GESTIONAR TU · Régimen de Información · ARCA · ASIP Santa
          Cruz
        </span>
        <span>
          login.ssn.gob.ar · gestionartu.ssn.gob.ar · arca.gob.ar ·
          asip.santacruz.gob.ar
        </span>
      </div>
    </div>
  );
}
