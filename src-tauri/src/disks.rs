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
    // Вызываем системную утилиту Linux
    let output = Command::new("df")
        .arg("-h")
        .output()
        .expect("failed to execute df -h");

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut disks = Vec::new();

    // Читаем вывод df -h построчно, пропускаем заголовок
    for line in stdout.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 6 {
            let filesystem = parts[0].to_string();

            // Логика фильтрации прямо в Rust
            if filter_type == "physical" && !filesystem.starts_with("/dev/") {
                continue; // Пропускаем виртуальные
            }
            if filter_type == "virtual" && filesystem.starts_with("/dev/") {
                continue; // Пропускаем физические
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
