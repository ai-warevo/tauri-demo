import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Disks } from "./features/disks/Disks";
import "./App.css";

type Tab = "home" | "disks" | "greet" | "settings";

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleGreet = async () => {
    if (!name) return;
    setMessage(await invoke("greet", { name }));
  };

  return (
    <div className="layout">
      {/* Левая панель навигации */}
      <aside className="sidebar">
        <div className="sidebar-title">Навигация</div>
        <button 
          className={`menu-item ${activeTab === "home" ? "active" : ""}`} 
          onClick={() => setActiveTab("home")}
        >
          Главная панель
        </button>
        <button 
          className={`menu-item ${activeTab === "disks" ? "active" : ""}`} 
          onClick={() => setActiveTab("disks")}
        >
          Мониторинг дисков
        </button>
        <button 
          className={`menu-item ${activeTab === "greet" ? "active" : ""}`} 
          onClick={() => setActiveTab("greet")}
        >
          Тест бэкенда (Rust)
        </button>
        <button 
          className={`menu-item ${activeTab === "settings" ? "active" : ""}`} 
          onClick={() => setActiveTab("settings")}
        >
          Настройки
        </button>
      </aside>

      {/* Правая панель с контентом */}
      <main className="main-content">
        {activeTab === "home" && (
          <div className="tab-content">
            <h2>Главная панель</h2>
            <p>Добро пожаловать в ваше новое десктопное приложение на Tauri v2!</p>
          </div>
        )}

        {/* Наш изолированный feature-компонент */}
        {activeTab === "disks" && <Disks />}

        {activeTab === "greet" && (
          <div className="tab-content">
            <h2>Тестирование IPC команд</h2>
            <div className="greet-box">
              <input 
                type="text" 
                placeholder="Введите имя..." 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="greet-input" 
              />
              <button onClick={handleGreet} className="greet-button">
                Отправить
              </button>
              {message && <p className="greet-response">{message}</p>}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="tab-content">
            <h2>Настройки</h2>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
