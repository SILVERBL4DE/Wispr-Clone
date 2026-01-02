import { useState, useRef } from 'react';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';

// INSTRUCTIONS: Replace with your actual Deepgram Key
const DEEPGRAM_KEY = import.meta.env.VITE_DEEPGRAM_API_KEY; 

export const useDeepgram = () => {
    const [transcript, setTranscript] = useState<string>('');
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const socketRef = useRef<any>(null);

    const startRecording = async () => {
        try {
            setTranscript('');
            setIsRecording(true);

            // 1. Get Microphone Stream
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // 2. Initialize Deepgram
            const deepgram = createClient(DEEPGRAM_KEY);
            const connection = deepgram.listen.live({
                model: "nova-2",
                language: "en-US",
                smart_format: true,
            });

            socketRef.current = connection;

            // 3. Handle Events
            connection.on(LiveTranscriptionEvents.Open, () => {
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;

                mediaRecorder.addEventListener('dataavailable', (event) => {
                    if (event.data.size > 0 && connection.getReadyState() === 1) {
                        connection.send(event.data);
                    }
                });

                mediaRecorder.start(250); // Send audio chunks every 250ms
            });

            connection.on(LiveTranscriptionEvents.Transcript, (data: any) => {
                const newText = data.channel.alternatives[0].transcript;
                if (newText) setTranscript(prev => prev + " " + newText);
            });

        } catch (error) {
            console.error("Mic/Network Error:", error);
            setIsRecording(false);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
        }
        if (socketRef.current) {
            socketRef.current.finish();
        }
        setIsRecording(false);
    };

    return { isRecording, transcript, startRecording, stopRecording };
};