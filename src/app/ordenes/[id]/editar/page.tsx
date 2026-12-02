"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Save,
  Loader2,
  UserRound,
  Truck,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Conductor = {
  id: string;
  cedula: string;
  nombre: string;
  puesto: string;
  activo: boolean;
};

type Vehiculo = {
  id: string;
  placa: string;
  registro: string;
  activo: boolean;
};

type Orden = {
  id: string;
  numero_orden: number;
  fecha: string;
  unidad_administrativa: string;
  conductor_id: string;
  vehiculo_id: string;
  cedula_conductor: string;
  nombre_conductor: string;
  puesto_conductor: string;
  placa_vehiculo: string;
  registro_vehiculo: string;
  hora_salida: string;
  hora_llegada: string | null;
  kilometraje_salida: number;
  kilometraje_llegada: number | null;
  destino: string;
    observaciones: string | null;
  estado: string;
  creado_por: string;
  motivo_rechazo: string | null;
};

function EditarOrdenContenido() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const ordenId = params.id;

  const [orden, setOrden] = useState<Orden | null>(null);
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [rol, setRol] = useState("");

  const [fecha, setFecha] = useState("");
  const [unidadAdministrativa, setUnidadAdministrativa] = useState("");
  const [conductorId, setConductorId] = useState("");
  const [vehiculoId, setVehiculoId] = useState("");
  const [horaSalida, setHoraSalida] = useState("");
  const [horaLlegada, setHoraLlegada] = useState("");
  const [kilometrajeSalida, setKilometrajeSalida] = useState("");
  const [kilometrajeLlegada, setKilometrajeLlegada] = useState("");
  const [destino, setDestino] = useState("");
  const [observaciones, setObservaciones] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      try {
        setCargando(true);
        setError("");

        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Debes iniciar sesión.");
        }

        const { data: perfil, error: perfilError } = await supabase
          .from("profiles")
          .select("rol, activo")
          .eq("id", user.id)
          .maybeSingle();

        if (perfilError || !perfil || !perfil.activo) {
          throw new Error("No se pudo verificar tu perfil.");
        }

        setRol(perfil.rol);

        if (
          perfil.rol !== "administrador" &&
          perfil.rol !== "operador"
        ) {
          throw new Error("No tienes permisos para editar órdenes.");
        }

        const [
          respuestaOrdenes,
          respuestaConductores,
          respuestaVehiculos,
        ] = await Promise.all([
          fetch("/api/ordenes", { cache: "no-store" }),
          fetch("/api/conductores", { cache: "no-store" }),
          fetch("/api/vehiculos", { cache: "no-store" }),
        ]);

        if (!respuestaOrdenes.ok) {
          throw new Error("No se pudieron consultar las órdenes.");
        }

        if (!respuestaConductores.ok) {
          throw new Error("No se pudieron cargar los conductores.");
        }

        if (!respuestaVehiculos.ok) {
          throw new Error("No se pudieron cargar los vehículos.");
        }

        const datosOrdenes = await respuestaOrdenes.json();
        const datosConductores = await respuestaConductores.json();
        const datosVehiculos = await respuestaVehiculos.json();

        const ordenEncontrada: Orden | undefined =
          (datosOrdenes.data ?? []).find(
            (item: Orden) => item.id === ordenId
          );

        if (!ordenEncontrada) {
          throw new Error(
            "La orden no existe o no tienes permiso para consultarla."
          );
        }

        if (
          ordenEncontrada.estado !== "borrador" &&
          ordenEncontrada.estado !== "rechazada"
        ) {
          throw new Error(
            "Esta orden no se puede editar porque su estado no lo permite."
          );
        }

        setOrden(ordenEncontrada);

        const listaConductores: Conductor[] =
          datosConductores.conductores ?? [];

        const listaVehiculos: Vehiculo[] =
          Array.isArray(datosVehiculos) ? datosVehiculos : [];

        setConductores(listaConductores);
        setVehiculos(listaVehiculos);

        setFecha(ordenEncontrada.fecha);
        setUnidadAdministrativa(
          ordenEncontrada.unidad_administrativa
        );
        setConductorId(ordenEncontrada.conductor_id);
        setVehiculoId(ordenEncontrada.vehiculo_id);
        setHoraSalida(
          ordenEncontrada.hora_salida?.slice(0, 5) ?? ""
        );
        setHoraLlegada(
          ordenEncontrada.hora_llegada?.slice(0, 5) ?? ""
        );
        setKilometrajeSalida(
          String(ordenEncontrada.kilometraje_salida)
        );
        setKilometrajeLlegada(
          ordenEncontrada.kilometraje_llegada === null
            ? ""
            : String(ordenEncontrada.kilometraje_llegada)
        );
        setDestino(ordenEncontrada.destino);
        setObservaciones(ordenEncontrada.observaciones ?? "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar la orden."
        );
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, [ordenId]);

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !fecha ||
      !conductorId ||
      !vehiculoId ||
      !horaSalida ||
      kilometrajeSalida === "" ||
      !destino.trim()
    ) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    const kmSalida = Number(kilometrajeSalida);
    const kmLlegada =
      kilometrajeLlegada.trim() === ""
        ? null
        : Number(kilometrajeLlegada);

    if (!Number.isFinite(kmSalida) || kmSalida < 0) {
      setError("El kilometraje de salida no es válido.");
      return;
    }

    if (
      kmLlegada !== null &&
      (!Number.isFinite(kmLlegada) || kmLlegada < kmSalida)
    ) {
      setError(
        "El kilometraje de llegada debe ser mayor o igual al de salida."
      );
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const respuesta = await fetch(`/api/ordenes/${ordenId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accion: "editar",
          fecha,
          conductor_id: conductorId,
          vehiculo_id: vehiculoId,
          hora_salida: horaSalida,
          hora_llegada: horaLlegada || null,
          kilometraje_salida: kmSalida,
          kilometraje_llegada: kmLlegada,
          destino: destino.trim(),
          observaciones: observaciones.trim() || null,
          unidad_administrativa: unidadAdministrativa.trim(),
        }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ?? "No se pudo actualizar la orden."
        );
      }

      router.push("/ordenes");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al actualizar la orden."
      );
    } finally {
      setGuardando(false);
    }
  }

  const conductorActual = conductores.find(
    (item) => item.id === conductorId
  );

  const vehiculoActual = vehiculos.find(
    (item) => item.id === vehiculoId
  );

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-500">
          <Loader2 size={22} className="animate-spin" />
          Cargando información de la orden...
        </div>
      </div>
    );
  }

  if (error && !orden) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-7 shadow-sm">
          <h1 className="text-xl font-bold text-slate-800">
            No se puede editar la orden
          </h1>

          <p className="mt-3 text-sm text-red-700">{error}</p>

          <Link
            href="/ordenes"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <ArrowLeft size={17} />
            Volver a órdenes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/ordenes"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
            >
              <ArrowLeft size={17} />
              Volver a órdenes
            </Link>

            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-800">
              <span className="rounded-xl bg-teal-100 p-2 text-teal-700">
                <ClipboardList size={25} />
              </span>
              Editar orden de movilización
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Orden N.º {orden?.numero_orden}
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            {orden?.estado === "rechazada" ? "Rechazada" : "Borrador"}
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {orden?.motivo_rechazo && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              Motivo del rechazo
            </p>
            <p className="mt-1 text-sm text-red-700">
              {orden.motivo_rechazo}
            </p>
          </div>
        )}

        <form onSubmit={manejarEnvio} className="space-y-6">

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <CalendarDays className="text-teal-700" size={21} />
              <div>
                <h2 className="font-semibold text-slate-800">
                  Información general
                </h2>
                <p className="text-xs text-slate-500">
                  Datos administrativos de la orden
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Fecha de la orden *
                </label>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Unidad administrativa *
                </label>
                <input
                  type="text"
                  value={unidadAdministrativa}
                  onChange={(e) =>
                    setUnidadAdministrativa(e.target.value)
                  }
                  required
                  maxLength={200}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <UserRound className="text-teal-700" size={21} />
              <div>
                <h2 className="font-semibold text-slate-800">
                  Conductor y vehículo
                </h2>
                <p className="text-xs text-slate-500">
                  Selecciona los recursos de la movilización
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Conductor *
                </label>
                <select
                  value={conductorId}
                  onChange={(e) => setConductorId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                >
                  <option value="">Selecciona un conductor</option>

                  {conductorActual &&
                    !conductorActual.activo && (
                      <option value={conductorActual.id}>
                        {conductorActual.nombre} — Inactivo
                      </option>
                    )}

                  {conductores
                    .filter((item) => item.activo)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nombre} — {item.cedula}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Vehículo *
                </label>
                <select
                  value={vehiculoId}
                  onChange={(e) => setVehiculoId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                >
                  <option value="">Selecciona un vehículo</option>

                  {vehiculoActual &&
                    !vehiculoActual.activo && (
                      <option value={vehiculoActual.id}>
                        {vehiculoActual.placa} — Inactivo
                      </option>
                    )}

                  {vehiculos
                    .filter((item) => item.activo)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.placa} — Registro: {item.registro}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {(conductores.length === 0 || vehiculos.length === 0) && (
              <p className="mt-4 text-xs text-amber-700">
                Comprueba que existan conductores y vehículos activos para poder guardar los cambios.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <Truck className="text-teal-700" size={21} />
              <div>
                <h2 className="font-semibold text-slate-800">
                  Datos de movilización
                </h2>
                <p className="text-xs text-slate-500">
                  Información de salida, llegada y destino
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Hora de salida *
                </label>
                <input
                  type="time"
                  value={horaSalida}
                  onChange={(e) => setHoraSalida(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Hora de llegada
                </label>
                <input
                  type="time"
                  value={horaLlegada}
                  onChange={(e) => setHoraLlegada(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Kilometraje de salida *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={kilometrajeSalida}
                  onChange={(e) =>
                    setKilometrajeSalida(e.target.value)
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Kilometraje de llegada
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={kilometrajeLlegada}
                  onChange={(e) =>
                    setKilometrajeLlegada(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Destino *
                </label>
                <input
                  type="text"
                  value={destino}
                  onChange={(e) => setDestino(e.target.value)}
                  required
                  maxLength={500}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Observaciones
                </label>
                <textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/ordenes"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {guardando ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Guardando cambios...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Guardar cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditarOrdenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 size={32} className="animate-spin text-teal-700" />
        </div>
      }
    >
      <EditarOrdenContenido />
    </Suspense>
  );
}