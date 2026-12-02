"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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

const UNIDAD_PREDETERMINADA =
  "DIRECCION DE TRANSPORTE Y OBRAS PUBLICAS ZONAL 7";

export default function NuevaOrdenPage() {
  const router = useRouter();

  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [fecha, setFecha] = useState("");
  const [unidadAdministrativa, setUnidadAdministrativa] =
    useState(UNIDAD_PREDETERMINADA);
  const [conductorId, setConductorId] = useState("");
  const [vehiculoId, setVehiculoId] = useState("");
  const [horaSalida, setHoraSalida] = useState("");
  const [kilometrajeSalida, setKilometrajeSalida] = useState("");
  const [destino, setDestino] = useState("");
  const [observaciones, setObservaciones] = useState("");

  useEffect(() => {
    const hoy = new Date();
    const fechaLocal = new Date(
      hoy.getTime() - hoy.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    setFecha(fechaLocal);

    async function cargarCatalogos() {
      try {
        setCargandoCatalogos(true);
        setError("");

        const [respuestaConductores, respuestaVehiculos] =
          await Promise.all([
            fetch("/api/conductores", { cache: "no-store" }),
            fetch("/api/vehiculos", { cache: "no-store" }),
          ]);

        if (!respuestaConductores.ok) {
          throw new Error("No se pudieron cargar los conductores.");
        }

        if (!respuestaVehiculos.ok) {
          throw new Error("No se pudieron cargar los vehículos.");
        }

        const datosConductores = await respuestaConductores.json();
        const datosVehiculos = await respuestaVehiculos.json();

        const listaConductores: Conductor[] =
          datosConductores.conductores ?? [];

        const listaVehiculos: Vehiculo[] =
          Array.isArray(datosVehiculos) ? datosVehiculos : [];

        const conductoresActivos = listaConductores.filter(
          (conductor) => conductor.activo
        );

        const vehiculosActivos = listaVehiculos.filter(
          (vehiculo) => vehiculo.activo
        );

        setConductores(conductoresActivos);
        setVehiculos(vehiculosActivos);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar los catálogos."
        );
      } finally {
        setCargandoCatalogos(false);
      }
    }

    cargarCatalogos();
  }, []);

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

    const kilometraje = Number(kilometrajeSalida);

    if (!Number.isFinite(kilometraje) || kilometraje < 0) {
      setError("El kilometraje debe ser un número válido y no negativo.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const respuesta = await fetch("/api/ordenes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fecha,
          conductor_id: conductorId,
          vehiculo_id: vehiculoId,
          hora_salida: horaSalida,
          kilometraje_salida: kilometraje,
          destino: destino.trim(),
          observaciones: observaciones.trim() || null,
          unidad_administrativa: unidadAdministrativa.trim(),
        }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ?? "No se pudo crear la orden."
        );
      }

      router.push("/ordenes");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar la orden."
      );
    } finally {
      setGuardando(false);
    }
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
              Nueva orden de movilización
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Completa la información para registrar una nueva orden.
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            Nueva · Borrador
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {cargandoCatalogos ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-slate-500">
            <Loader2 className="animate-spin" size={22} />
            Cargando conductores y vehículos...
          </div>
        ) : (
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    Selecciona los recursos que realizarán la movilización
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Selecciona un conductor</option>
                    {conductores.map((conductor) => (
                      <option key={conductor.id} value={conductor.id}>
                        {conductor.nombre} — {conductor.cedula}
                      </option>
                    ))}
                  </select>

                  {conductores.length === 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      No hay conductores activos registrados.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Vehículo *
                  </label>
                  <select
                    value={vehiculoId}
                    onChange={(e) => setVehiculoId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Selecciona un vehículo</option>
                    {vehiculos.map((vehiculo) => (
                      <option key={vehiculo.id} value={vehiculo.id}>
                        {vehiculo.placa} — Registro: {vehiculo.registro}
                      </option>
                    ))}
                  </select>

                  {vehiculos.length === 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      No hay vehículos activos registrados.
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
                <Truck className="text-teal-700" size={21} />
                <div>
                  <h2 className="font-semibold text-slate-800">
                    Datos de movilización
                  </h2>
                  <p className="text-xs text-slate-500">
                    Información de salida y destino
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    placeholder="Ej. 125430"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    placeholder="Escribe el destino de la movilización"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    placeholder="Observaciones adicionales (opcional)"
                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                disabled={
                  guardando ||
                  cargandoCatalogos ||
                  conductores.length === 0 ||
                  vehiculos.length === 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {guardando ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Guardar como borrador
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}