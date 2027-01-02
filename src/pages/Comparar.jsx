// Pantalla · Grabar y comparar (audio: persona 2 · espectrogramas: persona 3)

import { useState, useEffect } from 'react';
import Spectrum from '../graphics/Spectrum.jsx';
import Spectrogram from '../graphics/Spectrogram.jsx';
import { stopMic } from '../audio/audioEngine.js';
import Grabador from '../audio/Grabador.jsx';
import Reproductor from '../audio/Reproductor.jsx';

export default function Comparar({ exercise, onBack }) {
  const words = exercise.params.words ?? [];
  const [audioData, setAudioData] = useState(null);
  const [audioLogopedaData, setAudioLogopedaData] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioLogopedaUrl, setAudioLogopedaUrl] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  useEffect(() => () => stopMic(), []);

  
  useEffect(() => {
    if (!audioData) {
      setAudioUrl(null);
      return;
    }
    const url = URL.createObjectURL(audioData);
    setAudioUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [audioData]);

useEffect(() => {
  const controller = new AbortController();

  async function fetchAudio() {
    try {
      const res = await fetch('/modelos/sopa.weba', { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.blob();
      setAudioLogopedaData(data);
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Error cargando audio modelo:', err);
    }
  }

  fetchAudio();
  return () => controller.abort();
}, []);

useEffect(() => {
  if (!audioLogopedaData) {
    setAudioLogopedaUrl(null);
    return;
  }
  const url = URL.createObjectURL(audioLogopedaData);
  setAudioLogopedaUrl(url);

  return () => URL.revokeObjectURL(url);
}, [audioLogopedaData]);


  return (
    <main className="screen">
      <header className="row between">
        <button className="btn small" onClick={onBack}>← Volver</button>
      </header>
      <h1>{exercise.title}</h1>
      <div className="row">{words.map((w) => <span key={w} className="tag">{w}</span>)}</div>

      <section className="card">
        <strong>Modelo del logopeda</strong>
        {/* TODO (persona 2): reproducir la grabación del modelo */}
        <Reproductor url={audioLogopedaUrl}/>
        {audioLogopedaData
          ? <Spectrogram audio={audioLogopedaData} />
          : <span className="muted small">Todavía no hay grabación del logopeda.</span>}
      </section>

      <section className="card">
        <strong>Tu grabación</strong>
        {/* grabar, guardar y reproducir la voz del paciente */}
        <Reproductor url={audioUrl}/>
        {/* Mientras se graba, el espectro en directo; al terminar, el espectrograma */}
        {isRecording && <Spectrum color="#C25E00" height={100} />}
        {!isRecording && audioData && <Spectrogram audio={audioData} />}
        {!isRecording && !audioData && <span className="muted small">Pulsa «Grabar» y di las palabras.</span>}
      </section>

      {/* TODO (persona 2): comparar el centro de energía de la «s» (kHz) entre modelo y paciente */}
      <Grabador onRecord={setAudioData} onRecordingChange={setIsRecording}/>
    
    </main>
  );
}
