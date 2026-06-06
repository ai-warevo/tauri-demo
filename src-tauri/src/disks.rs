use std::process::Command;
use serde::Serialize;

#[derive(Serialize)]
pub struct DiskInfo {
    pub filesystem: String,
    pub size: String,
    pub used: String,
    pub avail: String,
    pub use_percent: String,
    pub mounted: String,
}

#[tauri::command]
pub fn get_disks(filter_type: String) -> Vec<DiskInfo> {
    let output = Command::new("df")
        .arg("-h")
        .output()
        .expect("failed to execute df -h");

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut disks: Vec<DiskInfo> = Vec::new();

    for line in stdout.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 6 {
            let filesystem = parts[0].to_string();

            // Фильтрация по типу
            if filter_type == "physical" && !filesystem.starts_with("/dev/") {
                continue;
            }
            if filter_type == "virtual" && filesystem.starts_with("/dev/") {
                continue;
            }

            // ФИКС ДЛЯ BTRFS: если мы смотрим физические диски, убираем дубликаты разделов
            if filter_type == "physical" && disks.iter().any(|d| d.filesystem == filesystem) {
                continue; // Пропускаем дубликат раздела (субфраншизы Btrfs)
            }

            disks.push(DiskInfo {
                filesystem,
                size: parts[1].to_string(),
                used: parts[2].to_string(),
                avail: parts[3].to_string(),
                use_percent: parts[4].to_string(),
                mounted: parts[5..].join(" "),
            });
        }
    }
    disks
}
