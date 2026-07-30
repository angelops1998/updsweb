/**
 * Mapeo de campos de ficha técnica por categorЧa. El slug de la categorЧa
 * en el backend coincide con las claves. Cada campo define:
 *  - key: nombre del campo (snake_case, coincide con backend)
 *  - label: texto visible
 *  - tipo: input number/text/checkbox/select
 *  - unidad: sufijo visible (GHz, GB, etc.)
 *  - opciones: para tipo select
 */
export type TipoCampo = 'text' | 'number' | 'checkbox' | 'select';

export interface CampoFicha {
  key: string;
  label: string;
  tipo: TipoCampo;
  unidad?: string;
  opciones?: string[];
}

export const FICHA_TECNICA_MAP: Record<string, CampoFicha[]> = {
  procesador_cpu: [
    { key: 'nucleos_hilos', label: 'Núcleos / Hilos', tipo: 'text' },
    { key: 'frecuencia_base_turbo_ghz', label: 'Frecuencia base / turbo', tipo: 'text', unidad: 'GHz' },
    { key: 'cache_l2_l3', label: 'Caché L2/L3', tipo: 'text' },
    { key: 'socket_generacion', label: 'Socket / Generación', tipo: 'text' },
  ],
  tarjeta_grafica_gpu: [
    { key: 'vram_capacidad_gb', label: 'VRAM', tipo: 'number', unidad: 'GB' },
    { key: 'vram_tipo', label: 'Tipo VRAM', tipo: 'select', opciones: ['GDDR6', 'GDDR6X', 'GDDR5', 'HBM2', 'HBM3'] },
    { key: 'nucleos_procesamiento', label: 'Núcleos de procesamiento', tipo: 'number' },
    { key: 'ancho_bus_bits', label: 'Ancho de bus', tipo: 'number', unidad: 'bits' },
    { key: 'tdp_conector_alimentacion', label: 'TDP / conector alimentación', tipo: 'text', unidad: 'W' },
  ],
  placa_madre: [
    { key: 'chipset', label: 'Chipset', tipo: 'text' },
    { key: 'factor_forma', label: 'Factor de forma', tipo: 'select', opciones: ['ATX', 'Micro-ATX', 'Mini-ITX', 'E-ATX'] },
    { key: 'fases_alimentacion_vrm', label: 'Fases alimentación VRM', tipo: 'number' },
    { key: 'conectividad_pcie_m2_wifi_audio', label: 'Conectividad PCIe/M.2/WiFi/Audio', tipo: 'text' },
  ],
  memoria_ram: [
    { key: 'capacidad_gb', label: 'Capacidad', tipo: 'number', unidad: 'GB' },
    { key: 'tipo_ddr', label: 'Tipo DDR', tipo: 'select', opciones: ['DDR3', 'DDR4', 'DDR5'] },
    { key: 'frecuencia_mts', label: 'Frecuencia', tipo: 'number', unidad: 'MT/s' },
    { key: 'latencia_cl', label: 'Latencia CL', tipo: 'text' },
    { key: 'soporte_perfil_xmp_expo', label: 'Soporte XMP/EXPO', tipo: 'checkbox' },
  ],
  almacenamiento: [
    { key: 'formato_interfaz', label: 'Formato / interfaz', tipo: 'select', opciones: ['SATA', 'M.2 NVMe', 'M.2 SATA', 'U.2'] },
    { key: 'velocidad_lectura_escritura_mbs', label: 'Velocidad lectura/escritura', tipo: 'text', unidad: 'MB/s' },
    { key: 'durabilidad_tbw', label: 'Durabilidad TBW', tipo: 'number', unidad: 'TBW' },
  ],
  fuente_alimentacion_psu: [
    { key: 'potencia_watts', label: 'Potencia', tipo: 'number', unidad: 'W' },
    { key: 'certificacion_80plus', label: 'Certificación 80Plus', tipo: 'select', opciones: ['White', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Titanium'] },
    { key: 'diseno_cableado', label: 'Diseño cableado', tipo: 'select', opciones: ['Modular', 'Semi-modular', 'No modular'] },
  ],
  refrigeracion: [
    { key: 'tdp_soportado_watts', label: 'TDP soportado', tipo: 'number', unidad: 'W' },
    { key: 'tamano_radiador_ventilador_mm', label: 'Tamaño radiador / ventilador', tipo: 'text', unidad: 'mm' },
  ],
  gabinete_case: [
    { key: 'compatibilidad_factor_forma', label: 'Compatibilidad factor forma', tipo: 'text' },
    { key: 'longitud_max_gpu', label: 'Longitud máx GPU', tipo: 'number', unidad: 'mm' },
    { key: 'flujo_aire_airflow', label: 'Flujo de aire', tipo: 'text' },
  ],
  monitor: [
    { key: 'tipo_panel', label: 'Tipo panel', tipo: 'select', opciones: ['IPS', 'VA', 'TN', 'OLED', 'QLED'] },
    { key: 'resolucion', label: 'Resolución', tipo: 'text' },
    { key: 'tasa_refresco_hz', label: 'Tasa de refresco', tipo: 'number', unidad: 'Hz' },
    { key: 'precision_color_gamut', label: 'Precisión color / gamut', tipo: 'text' },
  ],
  teclado: [
    { key: 'tipo_mecanismo', label: 'Tipo de mecanismo', tipo: 'select', opciones: ['Mecánico', 'Membrana', 'Híbrido', 'Mecánico óptico'] },
    { key: 'tipo_switch', label: 'Tipo de switch', tipo: 'text' },
    { key: 'formato_layout', label: 'Formato / layout', tipo: 'select', opciones: ['Full', 'TKL', '75%', '60%', '65%'] },
  ],
  mouse: [
    { key: 'sensor_dpi_max', label: 'Sensor DPI máx', tipo: 'number', unidad: 'DPI' },
    { key: 'polling_rate_hz', label: 'Polling rate', tipo: 'number', unidad: 'Hz' },
    { key: 'peso_gramos_ergonomia', label: 'Peso / ergonomía', tipo: 'text', unidad: 'g' },
  ],
  audio: [
    { key: 'respuesta_frecuencia_hz', label: 'Respuesta frecuencia', tipo: 'text', unidad: 'Hz' },
    { key: 'tipo_conectividad_sonido', label: 'Tipo conectividad', tipo: 'select', opciones: ['3.5mm', 'USB', 'Inalámbrico 2.4', 'Bluetooth', 'Híbrido'] },
  ],
};

/** Devuelve los campos de ficha para una categoría dada, o array vacío si no. */
export function fichaDeCategoria(slug?: string | null): CampoFicha[] {
  if (!slug) return [];
  return FICHA_TECNICA_MAP[slug] ?? [];
}
