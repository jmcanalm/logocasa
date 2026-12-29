// Pantalla · Grabar y comparar (audio: persona 2 · espectrogramas: persona 3)

import { useState, useEffect } from 'react';
import Spectrum from '../graphics/Spectrum.jsx';
import { stopMic, startRecording, stopRecording, isRecordingOn } from '../audio/audioEngine.js';

export default function Comparar({ exercise, onBack }) {
  const words = exercise.params.words ?? [];
  const [isRecording, setIsRecording] = useState(false);
  const [audioData, setAudioData] = useState(null);
  const [audioLogopedaData, setAudioLogopedaData] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioLogopedaUrl, setAudioLogopedaUrl] = useState(null);
  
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
        {audioLogopedaUrl && <audio controls src={audioLogopedaUrl}/>}
        {/* TODO (persona 3): espectrograma del modelo (WebGPU + alternativa Canvas 2D) */}
        <Spectrum color="#1D5FA8" height={100} />
      </section>

      <section className="card">
        <strong>Tu grabación</strong>
        {/* grabar, guardar y reproducir la voz del paciente */}
        {audioUrl && <audio controls src={audioUrl}/>}
        <Spectrum color="#C25E00" height={100} />
      </section>

      {/* TODO (persona 2): comparar el centro de energía de la «s» (kHz) entre modelo y paciente */}
      <button className="btn primary" style= { {background: isRecording ? 'gray' : "#C25E00"  } } onClick={async () => {await startRecording(); setIsRecording(isRecordingOn()); }}>
        Grabar
      </button>
      <button className="btn primary" style= { {background: isRecording ? "#C25E00" : 'gray' } } onClick={async () => {setAudioData(await stopRecording()); setIsRecording(isRecordingOn()); }}>
        Detener
      </button>
    
    </main>
  );
}
