'use client';
import { useState, useEffect } from 'react';
import { Trash2, FolderKanban, Mail, ExternalLink, CheckCircle2, Circle } from 'lucide-react';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface Proyecto {
  enlace_demo: string;
  id: number;
  titulo: string;
  descripcion: string;
  imagen_url: string;
  tecnologias: string;
}

interface Mensaje {
  id: number;
  nombre: string;
  email: string;
  mensaje: string;
  leido: boolean; // <-- Nuevo campo
}

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pestana, setPestana] = useState<'proyectos' | 'mensajes'>('proyectos');

  // Datos
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);

  // Formulario nuevo proyecto
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tecnologias, setTecnologias] = useState('');
  const [enlaceDemo, setEnlaceDemo] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [notificacion, setNotificacion] = useState('');
  const [proyectoEditando, setProyectoEditando] = useState<Proyecto | null>(null);

  const cargarDatos = async (tokenActual: string) => {
    
  try {
    // 1. Ejecutar ambas peticiones en paralelo y sin caché
    const [resProj, resMsg] = await Promise.all([
      fetch(`${API_URL}/api/proyectos`, {
        cache: 'no-store',
      }),
      fetch(`${API_URL}/api/contacto`, {
        headers: { 
          Authorization: `Bearer ${tokenActual}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
      }),
    ]);

    // 2. Procesar proyectos
    if (resProj.ok) {
      const dataProj = await resProj.json();
      setProyectos(dataProj);
    } else {
      console.error('Error al cargar proyectos:', resProj.status);
    }

    // 3. Procesar mensajes con validación de autenticación
    if (resMsg.ok) {
      const dataMsg = await resMsg.json();
      setMensajes(dataMsg);
    } else if (resMsg.status === 401) {
      console.warn('El token JWT ha expirado o no es válido.');
      setToken(null); // Desloguea al usuario para que renueve el token
    } else {
      console.error('Error al cargar mensajes:', resMsg.status, await resMsg.text());
    }
  } catch (err) {
    console.error('Error de red o conexión al backend:', err);
  }
};

// Se ejecuta al autenticarse o al cambiar de pestaña
useEffect(() => {
  if (token) {
    cargarDatos(token);
  }
}, [token, pestana]);

  const handleLogin = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const res = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      setToken(data.access_token);
      setNotificacion('Sesión iniciada');
    } else {
      setNotificacion('Credenciales incorrectas');
    }
  };

      // Llena el formulario con los datos del proyecto al que le diste clic
    const handleEditarProyecto = (p: Proyecto) => {
      setProyectoEditando(p);
      setTitulo(p.titulo);
      setDescripcion(p.descripcion);
      setTecnologias(p.tecnologias);
      setEnlaceDemo(p.enlace_demo || '');
      setImagen(null); // Limpia el archivo previo; solo eliges uno nuevo si quieres cambiar la foto
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Sube la pantalla al formulario
    };

  // Limpia el formulario y vuelve al modo "Crear"
    const cancelarEdicion = () => {
      setProyectoEditando(null);
      setTitulo('');
      setDescripcion('');
      setTecnologias('');
      setEnlaceDemo('');
      setImagen(null);
    };

    const handleCrearProyecto = async (e: React.SubmitEvent) => {
      e.preventDefault();
      if (!token) return;

      // Si estamos creando (no editando), la imagen sí es obligatoria
      if (!proyectoEditando && !imagen) {
        alert('Por favor selecciona una imagen');
        return;
      }

      const data = new FormData();
      data.append('titulo', titulo);
      data.append('descripcion', descripcion);
      data.append('tecnologias', tecnologias);
      data.append('enlace_demo', enlaceDemo);

      // Solo enviamos la imagen si seleccionaste un archivo nuevo
      if (imagen) {
        data.append('imagen', imagen);
      }

      // Decide si crea o actualiza
      const url = proyectoEditando
        ? `http://localhost:8000/api/proyectos/${proyectoEditando.id}`
        : 'http://localhost:8000/api/proyectos';
      const method = proyectoEditando ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });

      if (res.ok) {
        const proyectoGuardado = await res.json();

        if (proyectoEditando) {
          // Reemplaza el proyecto viejo por el actualizado en la lista
          setProyectos((prev) =>
            prev.map((p) => (p.id === proyectoGuardado.id ? proyectoGuardado : p))
          );
        } else {
          // Agrega el nuevo proyecto a la lista
          setProyectos((prev) => [...prev, proyectoGuardado]);
        }

        cancelarEdicion(); // Limpia todo al terminar
      }
  };

  

  const handleEliminarProyecto = async (id: number) => {
    if (!token || !confirm('¿Eliminar este proyecto?')) return;
    const res = await fetch(`http://localhost:8000/api/proyectos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setProyectos(proyectos.filter((p) => p.id !== id));
  };


  const handleEliminarMensaje = async (id: number) => {
    if (!token || !confirm('¿Seguro que deseas eliminar este mensaje?')) return;
    const res = await fetch(`http://localhost:8000/api/contacto/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setMensajes(mensajes.filter((m) => m.id !== id));
  };

  const handleToggleCheck = async (id: number) => {
  if (!token) return;

  const res = await fetch(`http://localhost:8000/api/contacto/${id}/toggle-check`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.ok) {
    const data = await res.json();
    setMensajes((prev) =>
      prev.map((m) => (m.id === id ? { ...m, leido: data.leido } : m))
    );
  }
};

  if (!token) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
        <form onSubmit={handleLogin} className="p-8 bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-md flex flex-col gap-4">
          <h1 className="text-2xl font-bold text-white text-center">Acceso Administrador</h1>
          {notificacion && <p className="text-sm text-yellow-400 text-center">{notificacion}</p>}
          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-white outline-none focus:border-blue-500"
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-white outline-none focus:border-blue-500"
          />
          <button type="submit" className="p-3 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-medium transition-colors">
            Entrar
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-12 px-4 bg-gray-950 text-white max-w-6xl mx-auto flex flex-col gap-8">
      {/* Barra superior */}
      <div className="flex flex-wrap justify-between items-center border-b border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Panel de Control</h1>
          <p className="text-sm text-gray-400">Gestiona tu portafolio y solicitudes de clientes</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-900 p-1 rounded-xl border border-gray-800">
            <button
              onClick={() => setPestana('proyectos')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                pestana === 'proyectos' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <FolderKanban size={16} /> Proyectos ({proyectos.length})
            </button>
            <button
              onClick={() => setPestana('mensajes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                pestana === 'mensajes' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Mail size={16} /> Mensajes ({mensajes.length})
            </button>
          </div>

          <button onClick={() => setToken(null)} className="text-sm text-red-400 hover:underline px-2">
            Salir
          </button>
        </div>
      </div>

      {/* PESTAÑA: PROYECTOS */}
      {pestana === 'proyectos' && (
        <div className="grid md:grid-cols-2 gap-10">
          <form onSubmit={handleCrearProyecto} className="p-6 bg-gray-900 rounded-2xl border border-gray-800 flex flex-col gap-4">
            <h2 className="text-xl font-semibold">Subir Proyecto</h2>
            {notificacion && <p className="text-sm text-yellow-400">{notificacion}</p>}

            <input
              type="text"
              placeholder="Título"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="p-3 rounded-lg bg-gray-950 border border-gray-800 outline-none focus:border-blue-500"
              required
            />
            <textarea
              placeholder="Descripción"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="p-3 rounded-lg bg-gray-950 border border-gray-800 outline-none focus:border-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Tecnologías (ej: FastAPI, Next.js)"
              value={tecnologias}
              onChange={(e) => setTecnologias(e.target.value)}
              className="p-3 rounded-lg bg-gray-950 border border-gray-800 outline-none focus:border-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Enlace Demo o Web (Opcional)"
              value={enlaceDemo}
              onChange={(e) => setEnlaceDemo(e.target.value)}
              className="p-3 rounded-lg bg-gray-950 border border-gray-800 outline-none focus:border-blue-500"
            />
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400">Captura o Portada:</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImagen(e.target.files?.[0] || null)}
                className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-800 file:text-white"
                required={!proyectoEditando}
              />
            </div>
            <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              {proyectoEditando ? 'Guardar Cambios' : 'Crear Proyecto'}
            </button>

            {proyectoEditando && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition-colors"
              >
                Cancelar
              </button>
            )}
          </div>
          </form>

          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold">Proyectos Publicados</h2>
            <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto pr-2">
              {proyectos.map((p) => (
                <div key={p.id} className="p-4 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-between gap-4">
                  <img src={p.imagen_url} alt={p.titulo} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{p.titulo}</h3>
                    <p className="text-xs text-gray-400 truncate">{p.tecnologias}</p>
                  </div>
                  <div className="flex items-center gap-2">
                  {/* NUEVO: Botón Editar */}
                  <button
                    type="button"
                    onClick={() => handleEditarProyecto(p)}
                    className="text-xs text-blue-400 hover:bg-blue-950/40 border border-blue-900/40 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Editar
                  </button>

                  <button onClick={() => handleEliminarProyecto(p.id)} className="p-2 text-red-400 hover:bg-red-950/40 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA: BANDEJA DE MENSAJES */}
      {pestana === 'mensajes' && (
  <div className="flex flex-col gap-4">
    <h2 className="text-xl font-semibold">Bandeja de Contactos Recibidos</h2>

    {mensajes.length === 0 ? (
      <p className="text-gray-500 text-center py-12 bg-gray-900 rounded-2xl border border-gray-800">
        No hay mensajes nuevos por el momento.
      </p>
    ) : (
      <div className="grid gap-4">
        {mensajes.map((m) => (
          <div
            key={m.id}
            className={`p-6 rounded-2xl border transition-all flex flex-col md:flex-row justify-between gap-4 items-start ${
              m.leido
                ? 'bg-gray-950/60 border-gray-800/50 opacity-70'
                : 'bg-gray-900 border-blue-500/30 shadow-lg shadow-blue-950/10'
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={`font-bold text-lg ${m.leido ? 'text-gray-400 line-through' : 'text-white'}`}>
                  {m.nombre}
                </span>

                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full border ${
                    m.leido
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      : 'bg-amber-950/40 text-amber-400 border-amber-800/40'
                  }`}
                >
                  {m.leido ? 'Atendido' : 'Pendiente'}
                </span>

                <a
                  href={`mailto:${m.email}`}
                  className="text-sm text-blue-400 hover:underline inline-flex items-center gap-1 ml-auto md:ml-0"
                >
                  {m.email} <ExternalLink size={12} />
                </a>
              </div>

              <p className="text-gray-300 text-sm whitespace-pre-wrap bg-gray-950 p-4 rounded-xl border border-gray-800/80">
                {m.mensaje}
              </p>
            </div>

            <div className="flex items-center gap-2 self-end md:self-start">
              {/* Botón de Check / Marcar como Atendido */}
              <button
                onClick={() => handleToggleCheck(m.id)}
                className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${
                  m.leido
                    ? 'bg-emerald-600/20 text-emerald-400 border-emerald-600/40 hover:bg-emerald-600/30'
                    : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                }`}
                title={m.leido ? 'Marcar como pendiente' : 'Marcar como atendido'}
              >
                {m.leido ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Circle size={16} />}
                {m.leido ? 'Completado' : 'Marcar check'}
              </button>

              {/* Botón de Eliminar */}
              <button
                onClick={() => handleEliminarMensaje(m.id)}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:bg-red-950/40 border border-red-900/40 px-3 py-2 rounded-lg transition-colors"
                title="Eliminar mensaje"
              >
                <Trash2 size={14} />
              </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
    </main>
  );
}