// Pantalla · Grabar y comparar (audio: persona 2 · espectrogramas: persona 3)

import { useState, useEffect } from 'react';
import Spectrum from '../graphics/Spectrum.jsx';
import Spectrogram from '../graphics/Spectrogram.jsx';
import { stopMic } from '../audio/audioEngine.js';
import { calcularCentroS, compararCentroS, MIN_S_HZ, MAX_S_HZ } from '../audio/utils.js';
import Grabador from '../audio/Grabador.jsx';
import Reproductor from '../audio/Reproductor.jsx';

const MIN_KHZ = MIN_S_HZ / 1000;
const MAX_KHZ = MAX_S_HZ / 1000;
const toPct = (khz) => Math.min(100, Math.max(0, ((khz - MIN_KHZ) / (MAX_KHZ - MIN_KHZ)) * 100));
const fmtKhz = (khz) => `${khz.toFixed(1).replace('.', ',')} kHz`;

export default function Comparar({ exercise, onBack }) {
  const words = exercise.params.words ?? [];
  const [audioData, setAudioData] = useState(null);
  const [audioLogopedaData, setAudioLogopedaData] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioLogopedaUrl, setAudioLogopedaUrl] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [energiaModelo, setEnergiaModelo] = useState(null);
  const [energiaPaciente, setEnergiaPaciente] = useState(null);
  useEffect(() => () => stopMic(), []);

  useEffect(() => {
    if (!audioLogopedaData) {
      setEnergiaModelo(null);
      return;
    }
    let cancelled = false;
    calcularCentroS(audioLogopedaData)
      .then((res) => !cancelled && setEnergiaModelo(res))
      .catch((err) => {
        console.error('Error analizando la «s» del modelo:', err);
        if (!cancelled) setEnergiaModelo(null);
      });
    return () => { cancelled = true; };
  }, [audioLogopedaData]);

  useEffect(() => {
    if (!audioData) {
      setEnergiaPaciente(null);
      return;
    }
    let cancelled = false;
    calcularCentroS(audioData)
      .then((res) => !cancelled && setEnergiaPaciente(res))
      .catch((err) => {
        console.error('Error analizando tu «s»:', err);
        if (!cancelled) setEnergiaPaciente(null);
      });
    return () => { cancelled = true; };
  }, [audioData]);

  const comparacion = compararCentroS(energiaModelo, energiaPaciente);

  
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

      {(energiaModelo || energiaPaciente) && (
        <section className="card">
          <strong>Centro de energía de la «s»</strong>
          <div className="meter" aria-label="Escala de frecuencia de la s entre 2,5 y 12 kHz">
            {energiaModelo && (
              <>
                <div
                  className="zone"
                  style={{
                    left: `${toPct(energiaModelo.minKhz)}%`,
                    width: `${Math.max(2, toPct(energiaModelo.maxKhz) - toPct(energiaModelo.minKhz))}%`,
                    background: 'rgba(29, 95, 168, 0.35)',
                    borderRadius: 999,
                  }}
                />
                <div
                  className="needle"
                  style={{ left: `${toPct(energiaModelo.centroKhz)}%`, background: '#1D5FA8' }}
                  title={`Modelo: ${fmtKhz(energiaModelo.centroKhz)}`}
                />
              </>
            )}
            {energiaPaciente && (
              <>
                <div
                  className="zone"
                  style={{
                    left: `${toPct(energiaPaciente.minKhz)}%`,
                    width: `${Math.max(2, toPct(energiaPaciente.maxKhz) - toPct(energiaPaciente.minKhz))}%`,
                    background: 'rgba(194, 94, 0, 0.35)',
                    borderRadius: 999,
                  }}
                />
                <div
                  className="needle"
                  style={{ left: `${toPct(energiaPaciente.centroKhz)}%`, background: '#C25E00' }}
                  title={`Tu grabación: ${fmtKhz(energiaPaciente.centroKhz)}`}
                />
              </>
            )}
          </div>
          <div className="row between small muted">
            <span>{fmtKhz(MIN_KHZ)}</span>
            <span>{fmtKhz(MAX_KHZ)}</span>
          </div>
          <div className="row between small">
            <span style={{ color: '#1D5FA8', fontWeight: 700 }}>
              Modelo: {energiaModelo ? `${fmtKhz(energiaModelo.centroKhz)} (${fmtKhz(energiaModelo.minKhz)}–${fmtKhz(energiaModelo.maxKhz)})` : '—'}
            </span>
            <span style={{ color: '#C25E00', fontWeight: 700 }}>
              Tú: {energiaPaciente ? `${fmtKhz(energiaPaciente.centroKhz)} (${fmtKhz(energiaPaciente.minKhz)}–${fmtKhz(energiaPaciente.maxKhz)})` : '—'}
            </span>
          </div>
          {comparacion && (
            <span className={`small status ${comparacion.estado === 'ok' ? 'ok' : 'off'}`}>
              {comparacion.mensaje} (diferencia: {comparacion.diffKhz > 0 ? '+' : ''}{fmtKhz(comparacion.diffKhz)})
            </span>
          )}
          {!isRecording && audioData && !energiaPaciente && (
            <span className="small muted">No se ha detectado una «s» clara en tu grabación.</span>
          )}
        </section>
      )}
      <Grabador onRecord={setAudioData} onRecordingChange={setIsRecording}/>
    
    </main>
  );
}
