// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use enigo::{Enigo, Keyboard, Settings};
use std::thread;
use std::time::Duration;

// COMMAND: Types the transcript into whatever app is currently focused
#[tauri::command]
fn type_text(text: String) {
    thread::spawn(move || {
        // Correct initialization for newer Enigo versions
        let mut enigo = Enigo::new(&Settings::default()).expect("Failed to init Enigo");

        // Give user 500ms to click into their target text field
        thread::sleep(Duration::from_millis(500));

        let _ = enigo.text(&text);
    });
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![type_text])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
