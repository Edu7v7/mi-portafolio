'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Code, Database, Server, ExternalLink } from 'lucide-react';
import Scene3D from '@/components/scene3d';
import Link from 'next/link';
import { Download, Mail } from 'lucide-react';
import ProjectsSection from '@/components/projectsSection';

interface Proyecto {
  id: number;
  titulo: string;
  descripcion: string;
  imagen_url: string;
  tecnologias: string;
  enlace_demo?: string;
}

export default function Home() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);

  useEffect(() => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    fetch(`${API_URL}/api/proyectos`)
      .then((res) => res.json())
      .then((data) => setProyectos(data))
      .catch((err) => console.error('Error cargando proyectos:', err));
  }, []);

  const services = [
    { title: 'Desarrollo Full-Stack', icon: <Code />, desc: 'Aplicaciones escalables con Next.js y FastAPI.' },
    { title: 'Arquitectura de Datos', icon: <Database />, desc: 'Diseño y optimización en PostgreSQL y MySQL.' },
    { title: 'Infraestructura TI', icon: <Server />, desc: 'Soporte, redes y despliegue en servidores.' }
  ];

  return (
    <main className="min-h-screen relative">
      {/* HERO */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-60">
          <Scene3D />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="z-10 text-center px-4"
        >
          <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 mb-6">
            Ingeniero de Sistemas
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-8">
            Transformando problemas complejos en soluciones tecnológicas elegantes, rápidas y escalables.
          </p>
          <a
            href="/public/cv_eduardo_quispe.pdf"
            download="CV_Ingeniero_Sistemas.pdf"
            className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-8 py-3 rounded-full font-medium transition-all hover:scale-105 mr-4"
          >
            <Download size={14} /> CV
          </a>
          <a href="#proyectos" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-full font-medium transition-all hover:scale-105">
            Ver Proyectos
          </a>
        </motion.div>
      </section>

      {/* SERVICIOS */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <motion.h2 
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold text-center mb-16"
        >
          Mis Servicios
        </motion.h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {services.map((srv, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              className="p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-blue-500/50 transition-colors"
            >
              <div className="text-blue-500 mb-4">{srv.icon}</div>
              <h3 className="text-xl font-bold mb-3">{srv.title}</h3>
              <p className="text-gray-400">{srv.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <ProjectsSection proyectos={proyectos} />
      {/* CATÁLOGO DE PROYECTOS 
      <section id="proyectos" className="py-24 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Catálogo de Proyectos</h2>

        {proyectos.length === 0 ? (
          <p className="text-center text-gray-500">No hay proyectos publicados todavía. Accede a /admin para registrar uno.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {proyectos.map((p) => (
              <motion.article 
                key={p.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <img src={p.imagen_url} alt={p.titulo} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{p.titulo}</h3>
                    <p className="text-gray-400 text-sm mb-4">{p.descripcion}</p>
                    <div className="flex flex-wrap gap-2">
                      {p.tecnologias.split(',').map((tech, idx) => (
                        <span key={idx} className="text-xs bg-blue-950 text-blue-300 border border-blue-800 px-2 py-1 rounded-md">
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {p.enlace_demo && (
                  <div className="p-6 pt-0">
                    <a 
                      href={p.enlace_demo} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                    >
                      Ver Proyecto <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        )}
      </section>*/}
      {/* CONTACT SECTION CONECTADA A FASTAPI */}
      <section id="contacto" className="py-24 px-4 bg-gray-900/50">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">Trabajemos juntos</h2>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

function ContactForm() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'exito' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado('enviando');

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/contacto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, mensaje }),
      });

      if (res.ok) {
        setEstado('exito');
        setNombre('');
        setEmail('');
        setMensaje('');
      } else {
        setEstado('error');
      }
    } catch {
      setEstado('error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
      {estado === 'exito' && <p className="text-emerald-400 text-center">¡Mensaje enviado con éxito!</p>}
      {estado === 'error' && <p className="text-red-400 text-center">Hubo un error al enviar el mensaje.</p>}
      
      <input
        type="text"
        placeholder="Tu Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="w-full p-3 rounded-lg bg-gray-950 border border-gray-800 text-white focus:border-blue-500 outline-none"
        required
      />
      <input
        type="email"
        placeholder="Tu Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-3 rounded-lg bg-gray-950 border border-gray-800 text-white focus:border-blue-500 outline-none"
        required
      />
      <textarea
        placeholder="Mensaje"
        rows={4}
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        className="w-full p-3 rounded-lg bg-gray-950 border border-gray-800 text-white focus:border-blue-500 outline-none"
        required
      />
      <button
        type="submit"
        disabled={estado === 'enviando'}
        className="bg-blue-600 text-white p-3 rounded-lg font-medium hover:bg-blue-500 transition-colors disabled:opacity-50"
      >
        {estado === 'enviando' ? 'Enviando...' : 'Enviar Mensaje'}
      </button>
    </form>
  );
}