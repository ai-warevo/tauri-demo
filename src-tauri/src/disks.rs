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
    let mut disks: Vec<DiskInfo> = Vec::new();

    let df_output = Command::new("df")
        .arg("-h")
        .output()
        .expect("failed to execute df -h");

    let df_stdout = String::from_utf8_lossy(&df_output.stdout);

    for line in df_stdout.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 6 {
            let filesystem = parts[0].to_string();

            if filter_type == "virtual" && filesystem.starts_with("/dev/") {
                continue;
            }
            if filter_type == "physical" && !filesystem.starts_with("/dev/") {
                continue;
            }
            if filter_type == "physical" && disks.iter().any(|d| d.filesystem == filesystem) {
                continue;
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

    if filter_type == "physical" {
        let lsblk_output = Command::new("lsblk")
            .arg("-p")
            .arg("-l")
            .arg("-o")
            .arg("NAME,SIZE,TYPE")
            .arg("-n")
            .output()
            .expect("failed to execute lsblk");

        let lsblk_stdout = String::from_utf8_lossy(&lsblk_output.stdout);

        for line in lsblk_stdout.lines() {
            let parts: Vec<&str> = line.split_whitespace().collect();
            if parts.len() >= 3 {
                let name = parts[0].to_string();
                let size = parts[1].to_string();
                let dev_type = parts[2];

                if dev_type == "part" {
                    if !disks.iter().any(|d| d.filesystem == name) {
                        disks.push(DiskInfo {
                            filesystem: name,
                            size,
                            used: "-".to_string(),
                            avail: "-".to_string(),
                            use_percent: "0%".to_string(),
                            mounted: "Не смонтирован (Windows)".to_string(),
                        });
                    }
                }
            }
        }
    }

    disks.sort_by(|a, b| b.filesystem.cmp(&a.filesystem));

    disks
}
