import { NavLink, Outlet } from "react-router-dom";
import { INVENTORY_MENU } from "./Menu";
import "./layout.css"; 

export default function AppLayout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">Ferretería JV</div>
        <nav>
          {INVENTORY_MENU.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="title">Módulo de Inventario</div>
          <div className="spacer" />
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
