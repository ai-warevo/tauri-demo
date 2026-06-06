import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

function App() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleGreet = async () => {
    if (!name) return;
    const reply: string = await invoke("greet", { name });
    setMessage(reply);
  };

  return (
    <div className="app-container">
      <h1>Tauri + React + Bun</h1>
      
      <div className="input-group">
        <input
          type="text"
          placeholder="Введите ваше имя..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="greet-input"
        />
        <button onClick={handleGreet} className="greet-button">
          Поздороваться
        </button>
      </div>

      {message && <p className="greet-message">{message}</p>}
    </div>
  );
}

export default App;
