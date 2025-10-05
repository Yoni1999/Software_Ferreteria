// src/auth/AuthGate.tsx
import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";
import { getSesionActiva, login, migrate, type Usuario } from "../lib/db";
import { z } from "zod";


const emailSchema = z
  .string()
  .min(3, "Email inválido")
  .max(254, "Email inválido")
  // permite "usuario@dominio" sin exigir .com, etc.
  .regex(/^[^\s@]+@[^\s@]+$/, "Email inválido");

const schema = z.object({
  email: emailSchema,
  password: z.string().min(6, "Mínimo 6 caracteres"),
});


type Props = { children: (ctx: { usuario: Usuario }) => JSX.Element };

export default function AuthGate({ children }: Props) {
  const [booting, setBooting] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState(() => localStorage.getItem("lastEmail") ?? "");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        // Asegura tablas + seed admin antes de cualquier consulta de sesión
        await migrate();
        const ses = await getSesionActiva();
        if (ses) setUsuario(ses.usuario);
      } catch (e) {
        console.error(e);
        setError("Error iniciando base de datos.");
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = schema.safeParse({
      email: email.trim().toLowerCase(),
      password,
    });

    if (!parsed.success) {
      // En Zod v3 es "issues", no "errors"
      const msg = parsed.error.issues[0]?.message ?? "Datos inválidos";
      setError(msg);
      return;
    }

    setSubmitting(true);
    try {
      const { usuario } = await login(parsed.data.email, parsed.data.password);
      localStorage.setItem("lastEmail", parsed.data.email);
      setUsuario(usuario);
    } catch (err: any) {
      setError(err?.message ?? "Error de login");
      emailRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  if (booting) return <div style={{ padding: 24 }}>Cargando…</div>;

  if (!usuario) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Inter, system-ui" }}>
        <form onSubmit={onSubmit} style={{ width: 360, display: "grid", gap: 12 }}>
          <h2>Ingresar</h2>

          <input
            ref={emailRef}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />

          <div style={{ display: "flex", gap: 8 }}>
            <input
              placeholder="Contraseña"
              type={showPwd ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="button" onClick={() => setShowPwd((v) => !v)}>
              {showPwd ? "Ocultar" : "Ver"}
            </button>
          </div>

          {error && <div style={{ color: "crimson", fontSize: 12 }}>{error}</div>}

          <button type="submit" disabled={submitting}>
            {submitting ? "Entrando…" : "Entrar"}
          </button>

          <div style={{ fontSize: 12, color: "#666" }}>
            Usuario inicial: <b>admin@local</b> / <b>admin123</b>
          </div>
        </form>
      </div>
    );
  }

  return children({ usuario });
}
