import React, { useState, useRef, useEffect, Suspense, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Activity, Zap, Shield, BarChart3, Database,
  ChevronRight, Globe, AlertCircle, Cpu, Sliders, Box, Layers, Monitor, Share2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls, Stars, Float, MeshDistortMaterial,
  PerspectiveCamera, Text, Float as FloatDrei, Points, PointMaterial,
  BakeShadows, SoftShadows, ContactShadows
} from '@react-three/drei';
import * as THREE from 'three';

const API_URL = "http://localhost:8000";



const ClusterPoints = ({ data }) => {
  const pointsRef = useRef();
  const lineRef = useRef();

  const { positions, colors, connections } = useMemo(() => {
    const pos = new Float32Array(data.length * 3);
    const cols = new Float32Array(data.length * 3);
    const conn = [];

    const palette = [
      new THREE.Color("#00f2ff"), 
      new THREE.Color("#bc13fe"), 
      new THREE.Color("#ffbd00"), 
    ];

    data.forEach((p, i) => {
      pos[i * 3] = p.x * 3;
      pos[i * 3 + 1] = p.y * 3;
      pos[i * 3 + 2] = p.z * 3;

      const c = palette[p.cluster % 3];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;

      
      if (i % 15 === 0 && i < data.length - 15) {
        conn.push(new THREE.Vector3(p.x * 3, p.y * 3, p.z * 3));
        conn.push(new THREE.Vector3(data[i + 15].x * 3, data[i + 15].y * 3, data[i + 15].z * 3));
      }
    });

    return { positions: pos, colors: cols, connections: conn };
  }, [data]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.001;
      pointsRef.current.rotation.x += 0.0005;
    }
  });

  return (
    <group>
      <Points ref={pointsRef} positions={positions} colors={colors} stride={3}>
        <PointMaterial
          transparent
          vertexColors
          size={0.15}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
      {}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={connections.length}
            array={new Float32Array(connections.flatMap(v => [v.x, v.y, v.z]))}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00f2ff" opacity={0.1} transparent />
      </lineSegments>
    </group>
  );
};

const IntelligentGlobe = () => {
  const globeRef = useRef();
  const dotsRef = useRef();

  
  const nodes = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 200; i++) {
      const phi = Math.acos(-1 + (2 * i) / 200);
      const theta = Math.sqrt(200 * Math.PI) * phi;
      const x = 5 * Math.sin(phi) * Math.cos(theta);
      const y = 5 * Math.sin(phi) * Math.sin(theta);
      const z = 5 * Math.cos(phi);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }, []);

  useFrame((state) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += 0.003;
    }
  });

  return (
    <group ref={globeRef}>
      <mesh>
        <sphereGeometry args={[4.9, 64, 64]} />
        <meshPhongMaterial color="#050505" transparent opacity={0.6} />
      </mesh>
      <mesh>
        <sphereGeometry args={[5, 64, 64]} />
        <meshBasicMaterial color="#00f2ff" wireframe transparent opacity={0.05} />
      </mesh>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color={i % 5 === 0 ? "#bc13fe" : "#00f2ff"} />
          {i % 10 === 0 && (
            <pointLight distance={1} intensity={0.5} color={i % 5 === 0 ? "#bc13fe" : "#00f2ff"} />
          )}
        </mesh>
      ))}
    </group>
  );
};

const NeuralTopology3D = ({ results }) => (
  <div className="w-full h-full relative">
    <Suspense fallback={<div className="flex items-center justify-center h-full text-white/10 uppercase tracking-widest">Initializing Neural Mapping...</div>}>
      <Canvas camera={{ position: [0, 0, 15], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        {results?.clusters_3d && <ClusterPoints data={results.clusters_3d} />}
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
        <PerspectiveCamera makeDefault position={[0, 0, 15]} />
      </Canvas>
    </Suspense>
    <div className="absolute top-8 left-8 pointer-events-none space-y-2">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
        <div className="text-[10px] font-mono tracking-[4px] text-accent opacity-50 uppercase">Neural Space Mapping</div>
      </div>
      <div className="text-3xl font-black italic tracking-tighter shadow-black drop-shadow-lg">PROJEKSİYON AKTİF</div>
    </div>
  </div>
);



const Navbar = ({ onViewChange, currentView }) => (
  <nav className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-[100]">
    <div className="flex items-center gap-4 cursor-pointer" onClick={() => onViewChange('landing')}>
      <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center font-bold text-black text-2xl shadow-[0_0_20px_#00f2ff88]">A</div>
      <span className="text-2xl font-black tracking-tighter">APOLLO <span className="text-accent">AI</span></span>
    </div>

    <div className="glass px-6 py-3 flex gap-8 items-center border-white/5">
      {[
        { id: 'analysis', label: 'Dashboard', icon: BarChart3 },
        { id: 'simulator', label: 'Simülatör', icon: Sliders },
        { id: 'network', label: 'Ağ Haritası', icon: Globe },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => onViewChange(item.id)}
          className={`flex items-center gap-2 transition-all relative px-3 py-1 text-[10px] tracking-[2px] uppercase font-black ${currentView === item.id ? 'text-accent' : 'text-white/30 hover:text-white'}`}
        >
          <item.icon size={14} />
          <span>{item.label}</span>
          {currentView === item.id && (
            <motion.div
              layoutId="nav-glow-box"
              className="absolute inset-0 bg-accent/10 border-b-2 border-accent -mb-4 blur-[1px]"
              initial={false}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
        </button>
      ))}
    </div>

    <div className="hidden md:flex items-center gap-4">
      <div className="text-right">
        <div className="text-[10px] font-mono opacity-30 uppercase tracking-widest leading-none">Status</div>
        <div className="text-[10px] font-bold text-accent uppercase tracking-widest">Ensemble Active</div>
      </div>
      <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_10px_#00f2ff]" />
    </div>
  </nav>
);

const Simulator = ({ meta }) => {
  const [inputs, setInputs] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (meta) {
      const initial = {};
      Object.entries(meta).forEach(([key, val]) => {
        initial[key] = val.avg;
      });
      setInputs(initial);
    }
  }, [meta]);

  const runPredict = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/predict`, { features: inputs });
      setPrediction(res.data.prediction);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (!meta) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 relative">
      <div className="lg:col-span-8 glass p-12 overflow-y-auto max-h-[70vh] custom-scrollbar border-accent/10">
        <h3 className="text-4xl font-black mb-12 flex items-center gap-6 italic">
          <Monitor className="text-accent" size={32} /> ANALİTİK KONTROLLER
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {Object.entries(meta).map(([name, range]) => (
            <div key={name} className="space-y-4 group">
              <div className="flex justify-between text-[10px] uppercase tracking-[3px] font-black group-hover:text-accent transition-colors">
                <span className="opacity-50 group-hover:opacity-100">{name}</span>
                <span className="text-accent font-mono">{inputs[name]?.toFixed(2)}</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min={range.min}
                  max={range.max}
                  step={(range.max - range.min) / 100}
                  value={inputs[name] || range.avg}
                  onChange={(e) => setInputs({ ...inputs, [name]: parseFloat(e.target.value) })}
                  className="w-full accent-accent bg-white/5 h-1 rounded-full appearance-none cursor-pointer"
                />
                <div className="absolute -bottom-4 w-full flex justify-between text-[8px] opacity-20 font-mono">
                  <span>{range.min.toFixed(0)}</span>
                  <span>{range.max.toFixed(0)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col gap-8">
        <div className="glass p-12 bg-accent/[0.02] border-accent/20 flex flex-col items-center justify-center text-center gap-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={40} /></div>
          <div className="space-y-2">
            <div className="text-accent uppercase font-black text-[12px] tracking-[6px]">Neural Prediction</div>
            <div className="h-px w-20 bg-accent/30 mx-auto" />
          </div>

          <AnimatePresence mode="wait">
            {prediction !== null ? (
              <motion.div
                key="pred"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative"
              >
                <div className="text-8xl font-black text-white drop-shadow-[0_0_30px_rgba(0,242,255,0.3)]">{prediction.toFixed(2)}</div>
                <div className="absolute -right-12 top-0 text-accent font-black text-sm uppercase rotate-90 origin-left tracking-widest mt-8">Computed</div>
              </motion.div>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-white/10 uppercase tracking-[10px] italic">Ready for Input</div>
            )}
          </AnimatePresence>

          <button
            onClick={runPredict}
            disabled={loading}
            className="w-full h-24 relative group overflow-hidden bg-white text-black font-black uppercase tracking-[5px] rounded-2xl transition-all hover:bg-accent active:scale-95 disabled:opacity-50"
          >
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
            <span className="relative z-10">{loading ? 'Processing...' : 'Sinyali İşle'}</span>
          </button>
        </div>

        <div className="glass p-10 space-y-6">
          <div className="flex gap-4 items-center">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent"><Share2 size={18} /></div>
            <h4 className="text-sm font-black uppercase tracking-[3px]">Etkileşim Analizi</h4>
          </div>
          <p className="text-xs text-white/50 leading-relaxed font-light">
            Bu simülasyon, seçili {Object.keys(inputs).length} parametrenin nöral ağ üzerindeki çapraz etkilerini (interaction effects) anlık olarak hesaplar.
          </p>
        </div>
      </div>
    </div>
  );
};



const App = () => {
  const [view, setView] = useState('landing');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await axios.post(`${API_URL}/analyze`, formData);
      setResults(res.data);
      setView('analysis');
    } catch (err) {
      setError("Bağlantı hatası veya veri formatı uyuşmazlığı.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-white font-outfit relative overflow-hidden pb-12 selection:bg-accent selection:text-black">
      {}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/clean-gray-paper.png')] opacity-[0.03] grayscale invert" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-magenta/5 blur-[150px] rounded-full" />
      </div>

      <Navbar onViewChange={setView} currentView={view} />

      <main className="relative z-10 pt-40 max-w-7xl mx-auto px-8">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -50 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <div className="relative mb-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-10 border border-accent/20 rounded-full border-dashed"
                />
                <h1 className="text-[14rem] font-black leading-none tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-b from-white to-white/5 drop-shadow-2xl">
                  APOLLO
                </h1>
              </div>

              <div className="max-w-2xl w-full">
                <div className="glass p-1 group relative cursor-pointer overflow-hidden mt-8 transition-transform hover:scale-[1.02]">
                  <input type="file" onChange={handleUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  <div className="p-16 border-2 border-dashed border-white/5 rounded-[2rem] flex flex-col items-center gap-8 group-hover:border-accent/30 transition-all">
                    {loading ? (
                      <div className="flex flex-col items-center gap-6">
                        <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                        <div className="text-accent animate-pulse font-mono tracking-[10px] text-xs uppercase">Deciphering...</div>
                      </div>
                    ) : (
                      <>
                        <div className="p-8 bg-accent/10 rounded-3xl text-accent shadow-[0_0_40px_rgba(0,242,255,0.1)]"><Upload size={40} /></div>
                        <div className="space-y-1">
                          <div className="text-3xl font-black uppercase tracking-widest italic leading-none">Veri Mimarisine Giriş</div>
                          <div className="text-white/30 text-[10px] tracking-[8px] uppercase font-bold">CSV / XLSX // DRAG & DROP</div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {error && <motion.div animate={{ scale: 1.1 }} className="mt-12 text-red-500 font-black uppercase tracking-[5px] flex items-center gap-3"><AlertCircle size={20} /> {error}</motion.div>}
            </motion.div>
          )}

          {view === 'analysis' && results && (
            <motion.div key="analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-16">
              <div className="flex justify-between items-end">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-px w-12 bg-accent" />
                    <span className="text-accent font-black tracking-[8px] text-[10px] uppercase">Orbital Analysis Dashboard</span>
                  </div>
                  <h2 className="text-8xl font-black uppercase italic leading-none">Nöral<br />Geometri</h2>
                </div>
                <div className="flex gap-4">
                  <div className="glass px-12 py-8 bg-accent/5 border-accent/20 text-center">
                    <div className="text-[10px] tracking-[6px] uppercase opacity-40 mb-2 font-bold leading-none">Model Kesinliği</div>
                    <div className="text-5xl font-black italic shadow-accent drop-shadow-md text-accent">%{(results.performance.r2 * 100).toFixed(1)}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 auto-rows-min">
                <div className="glass h-[600px] relative border-accent/10 shadow-2xl">
                  <NeuralTopology3D results={results} />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {[
                    { label: 'Sistem Sağlığı', v: results.health.score, sub: 'Stability', icon: Activity, color: 'text-accent' },
                    { label: 'R² Accuracy', v: results.performance.r2.toFixed(3), sub: 'Confidence', icon: Zap, color: 'text-yellow-400' },
                    { label: 'Anomali', v: results.health.anomalies, sub: 'Criticals', icon: Shield, color: 'text-red-500' },
                    { label: 'Hibrit Stacking', v: 'ACTIVE', sub: 'XGB + RF', icon: Cpu, color: 'text-magenta' }
                  ].map((s, i) => (
                    <motion.div
                      whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.05)' }}
                      key={i}
                      className="glass p-10 flex flex-col justify-between border-white/5 transition-all"
                    >
                      <div className={`p-4 w-fit rounded-2xl bg-white/5 ${s.color}`}><s.icon size={28} /></div>
                      <div>
                        <div className="text-5xl font-black mb-2 italic tracking-tighter">{s.v}</div>
                        <div className="text-[10px] uppercase tracking-[4px] opacity-40 font-black">{s.label}</div>
                      </div>
                    </motion.div>
                  ))}
                  <div className="col-span-2 glass p-10 flex flex-col gap-6 bg-white/[0.01]">
                    <div className="flex items-center gap-4">
                      <div className="w-1 h-8 bg-accent" />
                      <h4 className="text-xs font-black tracking-[10px] uppercase opacity-40">Sentient Executive Summary</h4>
                    </div>
                    <p className="text-xl font-light leading-relaxed text-white/60 italic border-accent/10 pl-4 py-2">
                      Analizimiz sonucunda, verinin 3 boyutlu izdüşümünde <span className="text-accent font-black">%{(results.insights.pca_variance * 100).toFixed(0)}</span> oranında bir yapısal kararlılık görüldü.
                      Bu tekillik içerisinde <span className="text-accent underline uppercase font-bold">{results.insights.top_feature}</span> faktörü, stratejik çıktıların ana belirleyicisidir.
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass p-16 border-accent/5">
                <div className="flex justify-between items-center mb-16">
                  <h3 className="text-4xl font-black italic uppercase tracking-tighter flex items-center gap-6">
                    <Layers className="text-accent" size={36} /> Faktör Etki Matrisi // <span className="text-white/20">SHAP Explainer</span>
                  </h3>
                </div>
                <div className="h-[450px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={Object.entries(results.shap).map(([name, value]) => ({ name, value }))} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" stroke="#ffffff11" fontSize={10} width={100} tick={{ fill: 'white', opacity: 0.3, letterSpacing: '2px' }} />
                      <Tooltip contentStyle={{ background: '#030305', border: '1px solid #ffffff11', borderRadius: '1.5rem', padding: '20px' }} cursor={{ fill: '#ffffff05' }} />
                      <Bar dataKey="value" radius={[0, 30, 30, 0]} barSize={20}>
                        {Object.entries(results.shap).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#00f2ff' : index === 1 ? '#bc13fe' : '#ffffff22'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'simulator' && results && (
            <motion.div key="simulator" initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }}>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-4">
                  <div className="h-px w-16 bg-accent" />
                  <span className="text-accent font-black tracking-[10px] text-[12px] uppercase">What-If Machine // Neural Testing</span>
                </div>
                <h2 className="text-8xl font-black uppercase italic leading-[0.8]">Senaryo<br />Laboratuvarı</h2>
              </div>
              <Simulator meta={results.simulation_meta} />
            </motion.div>
          )}

          {view === 'network' && (
            <motion.div
              key="network"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center min-h-[75vh]"
            >
              <div className="w-full h-[600px] glass relative overflow-hidden group border-white/5">
                <div className="absolute inset-0 z-0">
                  <Canvas camera={{ position: [0, 0, 15] }}>
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} />
                    <Stars radius={100} depth={50} count={3000} factor={4} />
                    <IntelligentGlobe />
                    <OrbitControls enableZoom={false} />
                  </Canvas>
                </div>
                <div className="relative z-10 p-20 flex flex-col h-full pointer-events-none">
                  <div className="mt-auto">
                    <h3 className="text-8xl font-black uppercase italic leading-[0.8] tracking-tighter">Küresel<br /><span className="text-stroke text-transparent">Düğüm Ağı</span></h3>
                    <p className="max-w-xl mt-8 opacity-40 text-sm tracking-[5px] uppercase font-light leading-relaxed">
                      Veri biliminin sınırları kırılarak tüm küresel veri noktaları tek bir nöral ağda birleşiyor.
                      Apollo v9.0, dağıtık zekanın zirve noktasıdır.
                    </p>
                  </div>
                  <div className="absolute top-20 right-20 text-right">
                    <div className="text-[10px] font-mono tracking-[10px] opacity-20 uppercase">Network Load</div>
                    <div className="text-4xl font-black text-accent italic">98.4 GB/s</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {}
      <div className="fixed bottom-12 left-12 z-50 transform rotate-[-90deg] origin-left text-[10px] font-mono tracking-[15px] opacity-20 uppercase whitespace-nowrap whitespace-pre">
        SYSTEM SECURE   //   ENCRYPTION: SH-256   //   STATUS: {results ? 'ANALYZED' : 'AWAITING_INPUT'}
      </div>
    </div>
  );
};

export default App;
