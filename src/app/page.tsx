"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  FileText,
  Users,
  CarFront,
  ClipboardCheck,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  XCircle,
  Menu,
  CalendarDays,
  ChevronDown,
  Truck,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    label: "Panel principal",
    icon: LayoutDashboard,
    href: "/",
    active: true,
  },
  {
    label: "Órdenes",
    icon: FileText,
    href: "/ordenes",
  },
  {
    label: "Conductores",
    icon: Users,
    href: "/conductores",
  },
  {
    label: "Vehículos",
    icon: CarFront,
    href: "/vehiculos",
  },
  {
    label: "Aprobaciones",
    icon: ClipboardCheck,
    href: "/aprobaciones",
  },
  {
    label: "Reportes",
    icon: ChartNoAxesCombined,
    href: "/reportes",
  },
];

const orders = [
  {
    number: "OM-00125",
    driver: "Carlos Mendoza",
    vehicle: "ABC-1234",
    destination: "Loja - Zamora",
    date: "01/12/2026",
    status: "Aprobada",
  },
  {
    number: "OM-00124",
    driver: "José Ramírez",
    vehicle: "GBA-4521",
    destination: "Machala - Pasaje",
    date: "01/12/2026",
    status: "Pendiente",
  },
  {
    number: "OM-00123",
    driver: "Luis González",
    vehicle: "OBA-7823",
    destination: "Loja - Catamayo",
    date: "30/11/2026",
    status: "Rechazada",
  },
  {
    number: "OM-00122",
    driver: "Pedro Sánchez",
    vehicle: "LBA-3210",
    destination: "Loja - Cuenca",
    date: "30/11/2026",
    status: "Aprobada",
  },
];

const stats = [
  {
    title: "Órdenes registradas",
    value: "125",
    description: "Total de órdenes",
    icon: FileText,
    color: "bg-teal-50 text-teal-700",
  },
  {
    title: "Pendientes",
    value: "08",
    description: "Esperando aprobación",
    icon: Clock3,
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Aprobadas",
    value: "104",
    description: "Órdenes autorizadas",
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Rechazadas",
    value: "13",
    description: "Requieren revisión",
    icon: XCircle,
    color: "bg-red-50 text-red-700",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Aprobada: "bg-emerald-50 text-emerald-700",
    Pendiente: "bg-amber-50 text-amber-700",
    Rechazada: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}

export default function Home() {
  const router = useRouter();

  const [nombre, setNombre] = useState("Usuario");
  const [rol, setRol] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function cargarPerfil() {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("nombre, rol, activo")
        .eq("id", user.id)
        .maybeSingle();

      if (error || !profile || !profile.activo) {
        await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      setNombre(profile.nombre || "Usuario");
      setRol(profile.rol || "");
      setLoadingUser(false);
    }

    cargarPerfil();
  }, [router]);

  async function cerrarSesion() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Error al cerrar sesión:", error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[#142D3B] text-white lg:flex">

        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
            <Truck size={23} />
          </div>

          <div>
            <h1 className="text-sm font-bold">
              MOVILIZACIÓN
            </h1>
            <p className="text-xs text-slate-400">
              Sistema institucional
            </p>
          </div>
        </div>

        <div className="px-5 py-7">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
            Menú principal
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                    item.active
                      ? "bg-teal-600 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <Link
            href="/configuracion"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/10"
          >
            <Settings size={19} />
            Configuración
          </Link>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 font-bold">
              {nombre.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{nombre}</p>
              <p className="text-xs capitalize text-slate-400">{rol}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="min-h-screen lg:ml-64">

        {/* HEADER */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-600 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Panel principal
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Gestión de órdenes de movilización
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Buscar"
              className="hidden rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 sm:block"
            >
              <Search size={19} />
            </button>

            <button
              aria-label="Notificaciones"
              className="relative rounded-lg border border-slate-200 p-2.5 text-slate-500"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <button
              onClick={cerrarSesion}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">
                {loggingOut ? "Saliendo..." : "Salir"}
              </span>
            </button>

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2 text-sm font-medium text-slate-700 sm:flex">
              {nombre}
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        <div className="space-y-8 p-5 md:p-8">

          {/* BIENVENIDA */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-800">
                Bienvenido al sistema
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Aquí puedes administrar y supervisar las órdenes de movilización.
              </p>
            </div>

            <Link
              href="/ordenes/nueva"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              <Plus size={18} />
              Nueva orden
            </Link>
          </section>

          {/* ESTADÍSTICAS */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <div className={`rounded-lg p-2.5 ${stat.color}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <h4 className="mt-5 text-3xl font-bold text-slate-800">
                    {stat.value}
                  </h4>

                  <p className="mt-1 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* RESUMEN */}
          <section className="grid gap-5 xl:grid-cols-3">

            <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Resumen de actividad
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Distribución de las órdenes registradas
                  </p>
                </div>

                <CalendarDays size={21} className="text-slate-400" />
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(#0d9488 0% 83.2%, #f59e0b 83.2% 89.6%, #ef4444 89.6% 100%)",
                  }}
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-bold text-slate-800">
                      125
                    </span>
                    <span className="text-xs text-slate-400">
                      Total órdenes
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full bg-teal-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Aprobadas
                      </p>
                      <p className="text-xs text-slate-400">104 órdenes</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full bg-amber-500" />
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Pendientes
                      </p>
                      <p className="text-xs text-slate-400">8 órdenes</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full bg-red-500" />
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Rechazadas
                      </p>
                      <p className="text-xs text-slate-400">13 órdenes</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ACCESO A APROBACIONES */}
            <div className="rounded-xl bg-[#142D3B] p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-white/10 p-3">
                  <ClipboardCheck size={23} />
                </div>

                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-300">
                  Requieren atención
                </span>
              </div>

              <h3 className="mt-7 text-4xl font-bold">08</h3>

              <p className="mt-2 text-sm text-slate-300">
                Órdenes pendientes de aprobación
              </p>

              <Link
                href="/aprobaciones"
                className="mt-7 flex items-center justify-between rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold hover:bg-teal-500"
              >
                Revisar solicitudes
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </section>

          {/* TABLA DE ORDENES */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-slate-800">
                  Órdenes recientes
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Últimas órdenes registradas en el sistema
                </p>
              </div>

              <Link
                href="/ordenes"
                className="flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                Ver todas
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">N.º Orden</th>
                    <th className="px-5 py-4">Conductor</th>
                    <th className="px-5 py-4">Vehículo</th>
                    <th className="px-5 py-4">Destino</th>
                    <th className="px-5 py-4">Fecha</th>
                    <th className="px-5 py-4">Estado</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr
                      key={order.number}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-teal-700">
                        {order.number}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                        {order.driver}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {order.vehicle}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {order.destination}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {order.date}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="pb-3 text-center text-xs text-slate-400">
            Sistema de Gestión de Órdenes de Movilización
            <br />
            Ministerio de Infraestructura y Tecnología
          </footer>
        </div>
      </main>
    </div>
  );
}