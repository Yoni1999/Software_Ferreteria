import AuthGate from "./auth/AuthGate";
import AppLayout from "./layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import ProductsList from "./pages/ProductList";
import ProductCreate from "./pages/ProductCreate";
import Movements from "./pages/Movements";
import Settings from "./pages/Settings";
import { HashRouter, Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <AuthGate>
      {() => (
        <HashRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products/new" element={<ProductCreate />} />
              <Route path="/products" element={<ProductsList />} />
              <Route path="/movements" element={<Movements />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </HashRouter>
      )}
    </AuthGate>
  );
}
