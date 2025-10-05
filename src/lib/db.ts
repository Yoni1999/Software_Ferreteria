// src/lib/db.ts

let dbPromise: Promise<any> | null = null;

export async function getDb() {
  if (!dbPromise) {
    const { default: Database } = await import("@tauri-apps/plugin-sql");
    dbPromise = Database.load("sqlite:ferrebox.sqlite");
  }
  return dbPromise;
}

export async function migrate() {
  const db = await getDb();
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        nombre TEXT NOT NULL,
        pass_hash TEXT NOT NULL,
        activo INTEGER NOT NULL DEFAULT 1,
        rol TEXT NOT NULL DEFAULT 'admin',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS sesiones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        token TEXT NOT NULL,
        exp TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sku TEXT UNIQUE,
        nombre TEXT NOT NULL,
        precio INTEGER NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed admin si no hay usuarios
    const rows = (await db.select("SELECT COUNT(*) as count FROM usuarios")) as { count: number }[];
    if ((rows?.[0]?.count ?? 0) === 0) {
      const { invoke } = await import("@tauri-apps/api/core");
      const pass_hash = (await invoke("hash_password", { plain: "admin123" })) as string;
      await db.execute(
        "INSERT INTO usuarios (email, nombre, pass_hash, rol) VALUES (?, ?, ?, ?)",
        ["admin@local", "Administrador", pass_hash, "admin"]
      );
      console.log("Usuario admin creado: admin@local / admin123 (cámbiala después)");
    }
  } catch (e: any) {
    console.error("DB migrate error:", e);
    throw new Error(e?.message ?? String(e));
  }
}

// ==== Productos ====
export type Producto = {
  id: number;
  sku: string | null;
  nombre: string;
  precio: number;
  stock: number;
  created_at: string;
};

export async function crearProducto(data: { sku?: string; nombre: string; precio: number; stock?: number }) {
  const db = await getDb();
  await db.execute(
    "INSERT INTO productos (sku, nombre, precio, stock) VALUES (?, ?, ?, ?)",
    [data.sku ?? null, data.nombre, data.precio, data.stock ?? 0]
  );
}

export async function listarProductos(): Promise<Producto[]> {
  const db = await getDb();
  return (await db.select("SELECT * FROM productos ORDER BY id DESC")) as Producto[];
}

// ==== Auth ====
export type Usuario = {
  id: number;
  email: string;
  nombre: string;
  rol: string;
  activo: number;
};

function randomToken(len = 48) {
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < len; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return s;
}

export async function login(email: string, password: string): Promise<{ usuario: Usuario; token: string }> {
  const db = await getDb();
  const users = (await db.select("SELECT * FROM usuarios WHERE email = ? AND activo = 1", [email])) as any[];
  if (!users.length) throw new Error("Usuario no existe o está inactivo");
  const u = users[0];

  const { invoke } = await import("@tauri-apps/api/core");
  const ok = (await invoke("verify_password", { plain: password, hash: u.pass_hash })) as boolean;
  if (!ok) throw new Error("Credenciales inválidas");

  const token = randomToken(48);
  const expISO = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  await db.execute("INSERT INTO sesiones (usuario_id, token, exp) VALUES (?, ?, ?)", [u.id, token, expISO]);

  const usuario: Usuario = { id: u.id, email: u.email, nombre: u.nombre, rol: u.rol, activo: u.activo };
  return { usuario, token };
}

export async function getSesionActiva(): Promise<{ usuario: Usuario; token: string } | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  const rows = (await db.select(
    `SELECT s.token, s.exp, u.id, u.email, u.nombre, u.rol, u.activo
     FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
     WHERE s.exp > ? ORDER BY s.id DESC LIMIT 1`,
    [now]
  )) as any[];
  if (!rows.length) return null;
  const r = rows[0];
  return { token: r.token, usuario: { id: r.id, email: r.email, nombre: r.nombre, rol: r.rol, activo: r.activo } };
}

export async function logout() {
  const db = await getDb();
  await db.execute("DELETE FROM sesiones");
}
