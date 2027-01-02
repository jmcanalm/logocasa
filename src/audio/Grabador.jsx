import { useState } from 'react';
import { startRecording, stopRecording, isRecordingOn } from '../audio/audioEngine.js';

export default function Grabador ({ onRecord, onRecordingChange }){

    const [isRecording, setIsRecording] = useState(false);

    const updateRecording = (recording) => {
        setIsRecording(recording);
        onRecordingChange?.(recording);
    };

    return ( 
    <>
        <button className="btn primary" style= { {background: isRecording ? 'gray' : "#C25E00"  } } onClick={async () => {await startRecording(); updateRecording(isRecordingOn()); }}>
            Grabar
        </button>
        <button className="btn primary" style= { {background: isRecording ? "#C25E00" : 'gray' } } onClick={async () => {const blob = await stopRecording(); onRecord(blob); updateRecording(isRecordingOn()); }}>
            Detener
        </button>
    </>
    );
}