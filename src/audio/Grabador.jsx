import { useState } from 'react';
import { startRecording, stopRecording, isRecordingOn } from '../audio/audioEngine.js';

export default function Grabador ({ onRecord }){

    const [isRecording, setIsRecording] = useState(false);

    return ( 
    <>
        <button className="btn primary" style= { {background: isRecording ? 'gray' : "#C25E00"  } } onClick={async () => {await startRecording(); setIsRecording(isRecordingOn()); }}>
            Grabar
        </button>
        <button className="btn primary" style= { {background: isRecording ? "#C25E00" : 'gray' } } onClick={async () => {onRecord(await stopRecording()); setIsRecording(isRecordingOn()); }}>
            Detener
        </button>
    </>
    );
}