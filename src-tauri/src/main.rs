// src-tauri/src/main.rs
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use argon2::{
  password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
  Argon2,
};
use rand_core::OsRng;

#[tauri::command]
fn hash_password(plain: String) -> Result<String, String> {
  let salt = SaltString::generate(&mut OsRng);
  let argon2 = Argon2::default();
  let hash = argon2
    .hash_password(plain.as_bytes(), &salt)
    .map_err(|e| e.to_string())?
    .to_string();
  Ok(hash)
}

#[tauri::command]
fn verify_password(plain: String, hash: String) -> Result<bool, String> {
  let parsed = PasswordHash::new(&hash).map_err(|e| e.to_string())?;
  let argon2 = Argon2::default();
  Ok(argon2.verify_password(plain.as_bytes(), &parsed).is_ok())
}

fn main() {
  tauri::Builder::default()
    // ✅ versión correcta del plugin SQL v2 (sin `.add`)
    .plugin(tauri_plugin_sql::Builder::default().build())
    .invoke_handler(tauri::generate_handler![hash_password, verify_password])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
