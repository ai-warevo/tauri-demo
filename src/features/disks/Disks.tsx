import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./Disks.css";

type DiskFilter = "all" | "physical" | "virtual";

interface DiskInfo {
  filesystem: string;
  size: string;
  used: string;
  avail: string;
  use_percent: string;
  mounted: string;
}

export function Disks() {
  const [disks, setDisks] = useState<DiskInfo[]>([]);
  const [diskFilter, setDiskFilter] = useState<DiskFilter>("physical");

  const fetchDisks = async (filter: DiskFilter) => {
    try {
      const data: DiskInfo[] = await invoke("get_disks", { filterType: filter });
      setDisks(data);
    } catch (err) {
      console.error("Ошибка получения дисков:", err);
    }
  };

  useEffect(() => {
    fetchDisks(diskFilter);
  }, [diskFilter]);

  return (
    <div className="tab-content">
      <div className="disks-header">
        <div className="disks-title-group">
          <h2>Системные разделы (df -h)</h2>
          <p>Данные фильтруются силами бэкенда на Rust.</p>
        </div>

        <div className="filter-buttons">
          <button className={`filter-btn ${diskFilter === "all" ? "active" : ""}`} onClick={() => setDiskFilter("all")}>Все</button>
          <button className={`filter-btn ${diskFilter === "physical" ? "active" : ""}`} onClick={() => setDiskFilter("physical")}>Физические</button>
          <button className={`filter-btn ${diskFilter === "virtual" ? "active" : ""}`} onClick={() => setDiskFilter("virtual")}>Виртуальные</button>
        </div>

        <button onClick={() => fetchDisks(diskFilter)} className="refresh-btn">Обновить</button>
      </div>

      <table className="disk-table">
        <thead>
          <tr>
            <th>Файловая система</th>
            <th>Размер</th>
            <th>Использовано</th>
            <th>Доступно</th>
            <th>Заполнено %</th>
            <th>Монтирование</th>
          </tr>
        </thead>
        <tbody>
          {disks.map((disk, idx) => {
            const pct = parseInt(disk.use_percent) || 0;
            return (
              <tr key={idx}>
                <td className="disk-filesystem">{disk.filesystem}</td>
                <td>{disk.size}</td>
                <td>{disk.used}</td>
                <td>{disk.avail}</td>
                <td>
                  <div className="progress-container">
                    <div className="progress-bar-bg">
                      <div className={`progress-bar-fill ${pct > 85 ? 'warning' : ''}`} style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className="progress-text">{disk.use_percent}</span>
                  </div>
                </td>
                <td className="disk-mounted">{disk.mounted}</td>
              </tr>
            );
          })}
          {disks.length === 0 && (
            <tr>
              <td colSpan={6} className="disk-empty-row">
                Нет данных от Rust бэкенда
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
