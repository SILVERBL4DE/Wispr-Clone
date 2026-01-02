import { useState } from "react";
import { invoke } from "@tauri-apps/api/core"; // To talk to Rust
import { useDeepgram } from "./useDeepgram";
import "./App.css";
import { FaMicrophone, FaKeyboard, FaRegCopy } from "react-icons/fa";

function App() {
  const { isRecording, transcript, startRecording, stopRecording } = useDeepgram();
  const [status, setStatus] = useState("Ready");

  // Feature: Insert Text (Calls Rust Backend)
  const handleInsert = async () => {
    setStatus("Typing...");
    try {
      // Logic: Minimizes app or waits (simulated here) then types
      await invoke("type_text", { text: transcript });
      setStatus("Text Inserted!");
    } catch (e) {
      console.error(e);
      setStatus("Error Inserting");
    }
    setTimeout(() => setStatus("Ready"), 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setStatus("Copied!");
    setTimeout(() => setStatus("Ready"), 2000);
  };

  return (
    <div className="container">
      <header>
        <h2>Wispr Clone</h2>
        <span className={`badge ${isRecording ? 'rec' : 'idle'}`}>
          {isRecording ? "Listening..." : status}
        </span>
      </header>

      <div className="transcript-box">
        {transcript || <p className="placeholder">Press Start to speak...</p>}
      </div>

      <div className="controls">
        <button 
          className={`btn-record ${isRecording ? 'recording' : ''}`}
          onClick={isRecording ? stopRecording : startRecording}
        >
          <FaMicrophone /> {isRecording ? "Stop" : "Start Recording"}
        </button>

        <div className="actions">
            <button className="btn-secondary" onClick={handleCopy} disabled={!transcript}>
                <FaRegCopy /> Copy
            </button>
            <button className="btn-primary" onClick={handleInsert} disabled={!transcript}>
                <FaKeyboard /> Insert Text
            </button>
        </div>
      </div>
    </div>
  );
}

export default App;