'use client';

import { useState, useMemo } from 'react';
import { 
  ExternalLink, X, ChevronLeft, ChevronRight, CheckCircle2, 
  Terminal, Code2, Layers, Search 
} from 'lucide-react';

export interface Proyecto {
  id: number;
  titulo: string;
  descripcion: string;
  imagen_url: string;
  tecnologias: string;
  enlace_demo?: string;
  galeria?: string[]; // Opcional para múltiples imágenes
}

interface Props {
  proyectos: Proyecto[];
}

export default function ProjectsSection({ proyectos = [] }: Props) {
  // --- ESTADOS PARA FILTROS ---
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>('Todos');
  const [busqueda, setBusqueda] = useState<string>('');

  // --- ESTADOS PARA EL MODAL ---
  const [proyectoActivo, setProyectoActivo] = useState<Proyecto | null>(null);
  const [indiceFoto, setIndiceFoto] = useState<number>(0);

  // 1. Categorías fijas
  const categorias = [
    'Todos',
    'Full Stack',
    'Backend & APIs',
    'Bases de Datos',
  ];

  // 2. Extracción dinámica de tecnologías
  const listaTecnologias = useMemo(() => {
    if (!proyectos || proyectos.length === 0) return [];
    const techs = new Set<string>();
    proyectos.forEach((p) => {
      if (p.tecnologias) {
        p.tecnologias.split(',').forEach((t) => {
          const limpia = t.trim();
          if (limpia) techs.add(limpia);
        });
      }
    });
    return Array.from(techs);
  }, [proyectos]);

  // 3. Lógica de Filtrado (Intacta)
  const proyectosFiltrados = useMemo(() => {
    return proyectos.filter((p) => {
      const textoCompleto = `${p.titulo} ${p.descripcion} ${p.tecnologias}`.toLowerCase();
      const techLower = (p.tecnologias || '').toLowerCase();

      if (busqueda.trim() !== '' && !textoCompleto.includes(busqueda.toLowerCase().trim())) {
        return false;
      }
      if (categoriaSeleccionada === 'Backend & APIs') {
        return techLower.includes('fastapi') || techLower.includes('python') || techLower.includes('api') || techLower.includes('rest');
      }
      if (categoriaSeleccionada === 'Bases de Datos') {
        return techLower.includes('postgres') || techLower.includes('sql') || techLower.includes('mysql') || techLower.includes('database');
      }
      if (categoriaSeleccionada === 'Full Stack') {
        return techLower.includes('next') || techLower.includes('react');
      }
      return true;
    });
  }, [proyectos, categoriaSeleccionada, busqueda]);

  // 4. Funciones del Modal
  const abrirModal = (p: Proyecto) => {
    setProyectoActivo(p);
    setIndiceFoto(0);
  };

  const cerrarModal = () => {
    setProyectoActivo(null);
  };

  const fotos = proyectoActivo?.galeria && proyectoActivo.galeria.length > 0 
    ? proyectoActivo.galeria 
    : proyectoActivo ? [proyectoActivo.imagen_url] : [];

  return (
    <section id="proyectos" className="py-20 px-4 max-w-6xl mx-auto">
      {/* Título */}
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
          Proyectos <span className="text-blue-500">Destacados</span>
        </h2>
        <p className="text-gray-400 mt-2 text-sm">
          Explora mis desarrollos filtrando por área de especialidad
        </p>
      </div>

      {/* --- BARRA DE FILTROS --- */}
      <div className="flex flex-col gap-4 mb-8 bg-gray-900/80 p-4 rounded-2xl border border-gray-800">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaSeleccionada(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  categoriaSeleccionada === cat
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                    : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
            <input
              type="text"
              placeholder="Buscar proyecto o skill..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {listaTecnologias.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-gray-800/60">
            <span className="text-xs text-gray-500 flex items-center gap-1 shrink-0 font-medium">
              <Code2 size={13} /> Tags:
            </span>
            {listaTecnologias.map((tech) => (
              <button
                key={tech}
                onClick={() => setBusqueda(tech)}
                className="text-[11px] px-2.5 py-1 rounded-md bg-gray-950 text-gray-400 border border-gray-800 hover:border-blue-500/40 hover:text-blue-300 transition-colors shrink-0"
              >
                {tech}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* --- GRID DE PROYECTOS FILTRADOS --- */}
      {proyectosFiltrados.length === 0 ? (
        <div className="text-center py-16 bg-gray-900/40 rounded-2xl border border-gray-800/60">
          <Layers className="mx-auto text-gray-600 mb-2" size={32} />
          <p className="text-gray-400 text-sm font-medium">No hay proyectos en esta categoría</p>
          <button
            onClick={() => {
              setCategoriaSeleccionada('Todos');
              setBusqueda('');
            }}
            className="mt-3 text-xs text-blue-400 hover:underline"
          >
            Restablecer a "Todos"
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proyectosFiltrados.map((p) => (
            <div
              key={p.id}
              onClick={() => abrirModal(p)}
              className="group cursor-pointer bg-gray-900 border border-gray-800 hover:border-blue-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/30 flex flex-col"
            >
              <div className="relative h-44 w-full bg-gray-950 overflow-hidden">
                <img
                  src={p.imagen_url}
                  alt={p.titulo}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-blue-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md text-xs font-medium text-white border border-white/10">
                    Ver detalles
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                    {p.titulo}
                  </h3>
                  <p className="text-gray-400 text-xs mt-2 line-clamp-2">
                    {p.descripcion}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800/80 flex flex-wrap gap-1.5">
                  {p.tecnologias.split(',').slice(0, 3).map((t, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                      {t.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- MODAL DE PREVISUALIZACIÓN --- */}
      {proyectoActivo && (
        <div 
          onClick={cerrarModal}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-gray-950 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          >
            <button
              onClick={cerrarModal}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-gray-900/80 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-700/60 backdrop-blur-md transition-all"
            >
              <X size={18} />
            </button>

            <div className="relative h-64 md:h-80 w-full bg-black/90 flex items-center justify-center overflow-hidden border-b border-gray-800/80">
              <img
                src={fotos[indiceFoto]}
                alt={proyectoActivo.titulo}
                className="w-full h-full object-contain md:object-cover"
              />

              {fotos.length > 1 && (
                <>
                  <button
                    onClick={() => setIndiceFoto((prev) => (prev > 0 ? prev - 1 : fotos.length - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gray-900/80 hover:bg-gray-800 text-white border border-gray-700/60 backdrop-blur-md transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setIndiceFoto((prev) => (prev < fotos.length - 1 ? prev + 1 : 0))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gray-900/80 hover:bg-gray-800 text-white border border-gray-700/60 backdrop-blur-md transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                  
                  <div className="absolute bottom-3 flex gap-1.5">
                    {fotos.map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-all ${
                          idx === indiceFoto ? 'bg-blue-500 w-5' : 'bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="p-6 md:p-8 overflow-y-auto space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
                  <Terminal size={14} /> Ficha Técnica del Proyecto
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  {proyectoActivo.titulo}
                </h2>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs uppercase text-gray-400 font-semibold tracking-wider">
                  Arquitectura y Alcance
                </h4>
                <p className="text-gray-300 text-sm md:text-base leading-relaxed bg-gray-900/50 p-4 rounded-2xl border border-gray-800/80 whitespace-pre-line">
                  {proyectoActivo.descripcion}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs uppercase text-gray-400 font-semibold tracking-wider">
                  Tecnologías & Herramientas Aplicadas
                </h4>
                <div className="flex flex-wrap gap-2">
                  {proyectoActivo.tecnologias.split(',').map((tech, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-blue-950/30 text-blue-300 border border-blue-800/40"
                    >
                      <CheckCircle2 size={12} className="text-blue-400" />
                      {tech.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {proyectoActivo.enlace_demo && (
                <div className="pt-2 flex justify-end">
                  <a
                    href={proyectoActivo.enlace_demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs md:text-sm shadow-lg shadow-blue-950/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Visitar Aplicación en Vivo <ExternalLink size={15} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}