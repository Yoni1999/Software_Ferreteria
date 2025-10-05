export type MenuItem = {
  label: string;
  to: string;
  icon?: React.ReactNode;
};

export const INVENTORY_MENU: MenuItem[] = [
  { label: "Dashboard", to: "/" },
  { label: "Crear producto", to: "/products/new" },
  { label: "Lista de productos", to: "/products" },
  { label: "Movimientos", to: "/movements" },
  { label: "Ajustes", to: "/settings" },
];
