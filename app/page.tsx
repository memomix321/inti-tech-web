"use client";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "../lib/supabase";

type CondicionCarta =
  | "Como Nuevo"
  | "Ligeramente Usada"
  | "Algo Usada"
  | "Bastante Usada";

interface Carta {
  id: number;
  nombre: string;
  juego: "Pokémon" | "Magic";
  expansion: string;
  rareza: string;
  idioma: string;
  condicion: CondicionCarta;
  precio: number;
  miraflores: number;
  lince: number;
  imagen: string;
}

type EstadoCustodia =
  | "Pre-registrado"
  | "Recepcionado en origen"
  | "En tránsito"
  | "Listo para recoger"
  | "Entregado";

type TipoPaqueteCustodia = "Carta suelta" | "Paquete / Lote cerrado";

type RolUsuario = "usuario" | "trabajador" | "admin";
type VistaApp = "inicio" | "catalogo" | "admin" | "custodia" | "seguimiento";

interface EncomiendaCliente {
  id: number;
  codigo: string;
  fechaRegistro: string;
  vendedor: string;
  contactoVendedor: string;
  comprador: string;
  contactoComprador: string;
  detalleCarta: string;
  condicion: CondicionCarta;
  comisionServicio: number;
  comisionPagada: boolean;
  montoCobro: number;
  origen: "Miraflores" | "Lince";
  destino: "Miraflores" | "Lince";
  estado: EstadoCustodia;
  fotoUrl?: string;
}

interface ConfirmacionPendiente {
  detalle: string;
  onConfirm: () => Promise<void>;
}

const CONDICIONES_ES: CondicionCarta[] = [
  "Como Nuevo",
  "Ligeramente Usada",
  "Algo Usada",
  "Bastante Usada",
];

const ESTADOS_CUSTODIA: EstadoCustodia[] = [
  "Pre-registrado",
  "Recepcionado en origen",
  "En tránsito",
  "Listo para recoger",
  "Entregado",
];

const EVENTOS_SEMANA = [
  {
    dia: "Viernes • 5:00 PM",
    sede: "Miraflores",
    titulo: "Commander Night / casual MTG",
    formato: "Mesas libres y pods por nivel • Promo de participación",
    badge: "Magic",
  },
  {
    dia: "Sábado • 3:00 PM",
    sede: "Lince",
    titulo: "Liga Pokémon TCG",
    formato: "Formato Estándar • Premios en sobres y puntos de liga",
    badge: "Pokémon",
  },
  {
    dia: "Domingo • 4:00 PM",
    sede: "Miraflores",
    titulo: "Trade & Singles Day",
    formato: "Espacio para intercambios entre jugadores y tasación en tienda",
    badge: "Comunidad",
  },
];

function mapearCustodiaDesdeDb(row: Record<string, unknown>): EncomiendaCliente {
  return {
    id: Number(row.id),
    codigo: String(row.codigo),
    fechaRegistro: String(row.fecha_registro),
    vendedor: String(row.vendedor),
    contactoVendedor: String(row.contacto_vendedor),
    comprador: String(row.comprador),
    contactoComprador: String(row.contacto_comprador),
    detalleCarta: String(row.detalle_carta),
    condicion: (row.condicion as CondicionCarta) || "Como Nuevo",
    comisionServicio: Number(row.comision_servicio ?? 5),
    comisionPagada: Boolean(row.comision_pagada),
    montoCobro: Number(row.monto_cobro ?? 0),
    origen: (row.origen as "Miraflores" | "Lince") || "Miraflores",
    destino: (row.destino as "Miraflores" | "Lince") || "Lince",
    estado: (row.estado as EstadoCustodia) || "Pre-registrado",
    fotoUrl: row.foto_url ? String(row.foto_url) : undefined,
  };
}

function analizarDetallePaquete(detalle: string) {
  const esPaqueteCerrado = detalle.startsWith("[PAQUETE CERRADO");
  const textoLimpio = detalle.replace(/^\[(PAQUETE CERRADO|CARTA SUELTA)[^\]]*\]\s*/i, "");
  const etiqueta = detalle.match(/^\[([^\]]+)\]/)?.[1] || null;
  return { esPaqueteCerrado, textoLimpio, etiqueta };
}

function comprimirImagen(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxAncho = 900;
        const escala = img.width > maxAncho ? maxAncho / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo procesar la imagen"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Archivo de imagen no válido"));
      img.src = String(ev.target?.result || "");
    };
    reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
    reader.readAsDataURL(file);
  });
}

export default function IntiTechApp() {
  const [rol, setRol] = useState<RolUsuario>("usuario");
  const [vista, setVista] = useState<VistaApp>("inicio");
  const [juegoFiltro, setJuegoFiltro] = useState<string>("todos");
  const [busqueda, setBusqueda] = useState<string>("");
  const [codigoRapidoInicio, setCodigoRapidoInicio] = useState<string>("");
  const [avisoSeccionExtra, setAvisoSeccionExtra] = useState<string>("");

  const [cartas, setCartas] = useState<Carta[]>([]);
  const [borradoresCartas, setBorradoresCartas] = useState<Record<number, Carta>>({});
  const [encomiendas, setEncomiendas] = useState<EncomiendaCliente[]>([]);
  const [cargandoDb, setCargandoDb] = useState<boolean>(true);
  const [errorDb, setErrorDb] = useState<string>("");

  const [confirmacion, setConfirmacion] = useState<ConfirmacionPendiente | null>(null);
  const [ejecutandoConfirmacion, setEjecutandoConfirmacion] = useState<boolean>(false);

  const [vendedorInput, setVendedorInput] = useState<string>("");
  const [contactoVendedorInput, setContactoVendedorInput] = useState<string>("");
  const [compradorInput, setCompradorInput] = useState<string>("");
  const [contactoCompradorInput, setContactoCompradorInput] = useState<string>("");
  const [tipoPaqueteInput, setTipoPaqueteInput] = useState<TipoPaqueteCustodia>("Carta suelta");
  const [cantidadCartasInput, setCantidadCartasInput] = useState<number>(1);
  const [detalleCartaInput, setDetalleCartaInput] = useState<string>("");
  const [comisionInput, setComisionInput] = useState<number>(5.0);
  const [origenCustodia, setOrigenCustodia] = useState<"Miraflores" | "Lince">("Miraflores");
  const [destinoCustodia, setDestinoCustodia] = useState<"Miraflores" | "Lince">("Lince");
  const [fotoBase64Input, setFotoBase64Input] = useState<string>("");
  const [nombreFotoInput, setNombreFotoInput] = useState<string>("");
  const [errorCustodia, setErrorCustodia] = useState<string>("");
  const [ultimoCodigoCustodia, setUltimoCodigoCustodia] = useState<string>("");
  const [guardandoCustodia, setGuardandoCustodia] = useState<boolean>(false);

  const [busquedaCustodia, setBusquedaCustodia] = useState<string>("");
  const [filtroRutaCustodia, setFiltroRutaCustodia] = useState<string>("todas");
  const [filtroEstadoCustodia, setFiltroEstadoCustodia] = useState<string>("todos");
  const [avisoEstadoCustodia, setAvisoEstadoCustodia] = useState<string>("");

  const [nuevaNombre, setNuevaNombre] = useState<string>("");
  const [nuevaJuego, setNuevaJuego] = useState<"Pokémon" | "Magic">("Pokémon");
  const [nuevaExpansion, setNuevaExpansion] = useState<string>("");
  const [nuevaRareza, setNuevaRareza] = useState<string>("Ultra Rara");
  const [nuevaIdioma, setNuevaIdioma] = useState<string>("Español");
  const [nuevaCondicion, setNuevaCondicion] = useState<CondicionCarta>("Como Nuevo");
  const [nuevaPrecio, setNuevaPrecio] = useState<number>(50);
  const [nuevaMiraflores, setNuevaMiraflores] = useState<number>(1);
  const [nuevaLince, setNuevaLince] = useState<number>(1);
  const [errorAdminCarta, setErrorAdminCarta] = useState<string>("");
  const [avisoAdminCarta, setAvisoAdminCarta] = useState<string>("");

  const [codigoConsulta, setCodigoConsulta] = useState<string>("CUST-2001");
  const [qrAbiertoId, setQrAbiertoId] = useState<number | null>(null);
  const [fotoModalUrl, setFotoModalUrl] = useState<string | null>(null);
  const [origenAppUrl, setOrigenAppUrl] = useState<string>("http://localhost:3000");
  const [ahoraMs, setAhoraMs] = useState<number>(0);

  const puedeVerStaff = rol === "trabajador" || rol === "admin";
  const puedeVerAdmin = rol === "admin";

  const pedirConfirmacion = (detalle: string, onConfirm: () => Promise<void>) => {
    setConfirmacion({ detalle, onConfirm });
  };

  const ejecutarConfirmacion = async () => {
    if (!confirmacion) return;
    setEjecutandoConfirmacion(true);
    try {
      await confirmacion.onConfirm();
    } finally {
      setEjecutandoConfirmacion(false);
      setConfirmacion(null);
    }
  };

  const cambiarRol = (nuevoRol: RolUsuario) => {
    setRol(nuevoRol);
    if (nuevoRol === "usuario" && vista === "admin") {
      setVista("inicio");
    } else if (nuevoRol === "trabajador" && vista === "admin") {
      setVista("custodia");
    }
  };

  useEffect(() => {
    setAhoraMs(Date.now());
    if (typeof window !== "undefined") {
      setOrigenAppUrl(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      const pedidoParam = params.get("pedido");
      if (pedidoParam) {
        setCodigoConsulta(pedidoParam.toUpperCase());
        setRol("usuario");
        setVista("seguimiento");
      }
    }

    const cargarDatosIniciales = async () => {
      setCargandoDb(true);
      setErrorDb("");

      const { data: cartasDb, error: errCartas } = await supabase
        .from("cartas")
        .select("*")
        .order("id", { ascending: true });

      if (errCartas) {
        setErrorDb(`Error al conectar con Supabase (cartas): ${errCartas.message}`);
        setCargandoDb(false);
        return;
      }

      if (cartasDb) {
        const listaCartas = cartasDb.map((c) => ({
          ...c,
          precio: Number(c.precio),
          miraflores: Number(c.miraflores),
          lince: Number(c.lince),
        })) as Carta[];
        setCartas(listaCartas);
        const mapaBorradores: Record<number, Carta> = {};
        for (const c of listaCartas) {
          mapaBorradores[c.id] = { ...c };
        }
        setBorradoresCartas(mapaBorradores);
      }

      const { data: custodiasDb, error: errCustodias } = await supabase
        .from("custodias")
        .select("*")
        .order("id", { ascending: false });

      if (errCustodias) {
        setErrorDb(`Error al leer custodias: ${errCustodias.message}`);
        setCargandoDb(false);
        return;
      }

      if (custodiasDb) {
        setEncomiendas(custodiasDb.map(mapearCustodiaDesdeDb));
      }

      setCargandoDb(false);
    };

    cargarDatosIniciales();
  }, []);

  const cartasDestacadas = [...cartas]
    .sort((a, b) => b.precio - a.precio)
    .slice(0, 4);

  const cartasFiltradas = cartas.filter((c) => {
    const coincideJuego = juegoFiltro === "todos" || c.juego === juegoFiltro;
    const coincideTexto =
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.expansion.toLowerCase().includes(busqueda.toLowerCase());
    return coincideJuego && coincideTexto;
  });

  const buscarDesdeInicio = (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = codigoRapidoInicio.trim().toUpperCase();
    if (limpio) {
      setCodigoConsulta(limpio);
    }
    setVista("seguimiento");
  };

  const manejarSeleccionFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorCustodia("");
    const file = e.target.files?.[0];
    if (!file) {
      setFotoBase64Input("");
      setNombreFotoInput("");
      return;
    }
    try {
      const comprimida = await comprimirImagen(file);
      setFotoBase64Input(comprimida);
      setNombreFotoInput(file.name);
    } catch {
      setErrorCustodia("No se pudo procesar la foto seleccionada. Intenta con otra imagen.");
    }
  };

  const registrarCustodiaCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCustodia("");

    if (!vendedorInput.trim() || !compradorInput.trim() || !detalleCartaInput.trim()) {
      setErrorCustodia("Completa quien deja el envío, quien lo recoge y la descripción declarada.");
      return;
    }

    if (origenCustodia === destinoCustodia) {
      setErrorCustodia("La sede de recepción y la sede de entrega deben ser distintas.");
      return;
    }

    setGuardandoCustodia(true);
    const maxNum = encomiendas.reduce((acc, item) => {
      const num = Number(item.codigo.replace("CUST-", ""));
      return !isNaN(num) && num > acc ? num : acc;
    }, 2000);
    const codigoCustodia = `CUST-${maxNum + 1}`;
    const marcaTiempo = Date.now();
    setAhoraMs(marcaTiempo);

    const cant = Math.max(1, Number(cantidadCartasInput) || 1);
    const prefijo =
      tipoPaqueteInput === "Paquete / Lote cerrado"
        ? `[PAQUETE CERRADO • ${cant} carta(s) declaradas • Contenido sin verificar]`
        : `[CARTA SUELTA • ${cant} carta(s)]`;
    const detalleFormateado = `${prefijo} ${detalleCartaInput.trim()}`;

    const payload = {
      codigo: codigoCustodia,
      fecha_registro: new Date(marcaTiempo).toISOString(),
      vendedor: vendedorInput.trim(),
      contacto_vendedor: contactoVendedorInput.trim() || "No indicado",
      comprador: compradorInput.trim(),
      contacto_comprador: contactoCompradorInput.trim() || "No indicado",
      detalle_carta: detalleFormateado,
      condicion: "Como Nuevo",
      comision_servicio: Number(comisionInput) >= 0 ? Number(comisionInput) : 5.0,
      comision_pagada: false,
      monto_cobro: 0,
      origen: origenCustodia,
      destino: destinoCustodia,
      estado: "Pre-registrado",
      foto_url: fotoBase64Input || null,
    };

    const { data, error } = await supabase.from("custodias").insert([payload]).select().single();
    setGuardandoCustodia(false);

    if (error || !data) {
      setErrorCustodia(`No se pudo guardar en Supabase: ${error?.message || "Error desconocido"}`);
      return;
    }

    const creada = mapearCustodiaDesdeDb(data);
    setEncomiendas([creada, ...encomiendas]);
    setUltimoCodigoCustodia(codigoCustodia);
    setCodigoConsulta(codigoCustodia);
    setVendedorInput("");
    setContactoVendedorInput("");
    setCompradorInput("");
    setContactoCompradorInput("");
    setTipoPaqueteInput("Carta suelta");
    setCantidadCartasInput(1);
    setDetalleCartaInput("");
    setComisionInput(5.0);
    setFotoBase64Input("");
    setNombreFotoInput("");
  };

  const solicitarAlternarComisionPagada = (id: number) => {
    if (!puedeVerStaff) return;
    setAvisoEstadoCustodia("");
    const actual = encomiendas.find((e) => e.id === id);
    if (!actual) return;

    const nuevoValor = !actual.comisionPagada;
    const accionTexto = nuevoValor
      ? `Marcar comisión como PAGADA en ${actual.codigo} (S/. ${actual.comisionServicio.toFixed(2)})`
      : `Marcar comisión como PENDIENTE en ${actual.codigo}`;

    pedirConfirmacion(accionTexto, async () => {
      const { error } = await supabase
        .from("custodias")
        .update({ comision_pagada: nuevoValor })
        .eq("id", id);

      if (error) {
        setAvisoEstadoCustodia(`Error al actualizar comisión: ${error.message}`);
        return;
      }

      setEncomiendas((prev) =>
        prev.map((enc) => (enc.id === id ? { ...enc, comisionPagada: nuevoValor } : enc))
      );
    });
  };

  const solicitarActualizarEstadoCustodia = (id: number, nuevoEstado: EstadoCustodia) => {
    if (!puedeVerStaff) return;
    setAvisoEstadoCustodia("");

    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo || objetivo.estado === nuevoEstado) return;

    const exigeComision = nuevoEstado !== "Pre-registrado";
    if (exigeComision && !objetivo.comisionPagada) {
      setAvisoEstadoCustodia(
        `Marca primero "Comisión pagada" en ${objetivo.codigo} antes de cambiar a "${nuevoEstado}".`
      );
      return;
    }

    const { textoLimpio } = analizarDetallePaquete(objetivo.detalleCarta);

    pedirConfirmacion(
      `Cambiar estado de ${objetivo.codigo} (${textoLimpio}) de "${objetivo.estado}" a "${nuevoEstado}"`,
      async () => {
        const { error } = await supabase
          .from("custodias")
          .update({ estado: nuevoEstado })
          .eq("id", id);

        if (error) {
          setAvisoEstadoCustodia(`Error al actualizar estado: ${error.message}`);
          return;
        }

        setEncomiendas((prev) =>
          prev.map((enc) => (enc.id === id ? { ...enc, estado: nuevoEstado } : enc))
        );
      }
    );
  };

  const solicitarEliminarCustodiaAdmin = (id: number) => {
    if (!puedeVerAdmin) return;
    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo) return;

    const { textoLimpio } = analizarDetallePaquete(objetivo.detalleCarta);

    pedirConfirmacion(
      `Anular y eliminar permanentemente el registro ${objetivo.codigo} (${textoLimpio})`,
      async () => {
        const { error } = await supabase.from("custodias").delete().eq("id", id);
        if (error) {
          setAvisoEstadoCustodia(`Error al anular registro: ${error.message}`);
          return;
        }
        setEncomiendas((prev) => prev.filter((enc) => enc.id !== id));
        if (qrAbiertoId === id) setQrAbiertoId(null);
      }
    );
  };

  const editarBorradorCarta = (
    id: number,
    campo: "precio" | "miraflores" | "lince" | "condicion",
    valor: number | CondicionCarta
  ) => {
    const valorFinal =
      campo === "condicion" ? (valor as CondicionCarta) : Math.max(0, Number(valor) || 0);

    setBorradoresCartas((prev) => {
      const base = prev[id] || cartas.find((c) => c.id === id);
      if (!base) return prev;
      return {
        ...prev,
        [id]: { ...base, [campo]: valorFinal },
      };
    });
  };

  const solicitarGuardarFilaCartaAdmin = (id: number) => {
    if (!puedeVerAdmin) return;
    setErrorAdminCarta("");
    setAvisoAdminCarta("");

    const original = cartas.find((c) => c.id === id);
    const borrador = borradoresCartas[id];
    if (!original || !borrador) return;

    pedirConfirmacion(
      `Guardar cambios en "${original.nombre}": Precio S/. ${borrador.precio.toFixed(2)}, Miraflores: ${borrador.miraflores}, Lince: ${borrador.lince}, Estado: ${borrador.condicion}`,
      async () => {
        const { error } = await supabase
          .from("cartas")
          .update({
            precio: borrador.precio,
            miraflores: borrador.miraflores,
            lince: borrador.lince,
            condicion: borrador.condicion,
          })
          .eq("id", id);

        if (error) {
          setErrorAdminCarta(`Error guardando cambio en catálogo: ${error.message}`);
          return;
        }

        setCartas((prev) => prev.map((c) => (c.id === id ? { ...borrador } : c)));
        setAvisoAdminCarta(`Cambios guardados en ${original.nombre}.`);
      }
    );
  };

  const agregarCartaAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAdminCarta("");
    setAvisoAdminCarta("");
    if (!puedeVerAdmin) return;

    if (!nuevaNombre.trim() || !nuevaExpansion.trim()) {
      setErrorAdminCarta("Ingresa el nombre de la carta y su expansión.");
      return;
    }

    const emojiPorDefecto = nuevaJuego === "Pokémon" ? "🃏" : "🔮";
    const payload = {
      nombre: nuevaNombre.trim(),
      juego: nuevaJuego,
      expansion: nuevaExpansion.trim(),
      rareza: nuevaRareza.trim() || "Rara",
      idioma: nuevaIdioma.trim() || "Español",
      condicion: nuevaCondicion,
      precio: Math.max(0, Number(nuevaPrecio) || 0),
      miraflores: Math.max(0, Number(nuevaMiraflores) || 0),
      lince: Math.max(0, Number(nuevaLince) || 0),
      imagen: emojiPorDefecto,
    };

    pedirConfirmacion(
      `Agregar nueva carta "${payload.nombre}" (${payload.juego}) a S/. ${payload.precio.toFixed(2)}`,
      async () => {
        const { data, error } = await supabase.from("cartas").insert([payload]).select().single();
        if (error || !data) {
          setErrorAdminCarta(`Error al añadir carta: ${error?.message || "Error desconocido"}`);
          return;
        }

        const nuevaCarta: Carta = {
          ...data,
          precio: Number(data.precio),
          miraflores: Number(data.miraflores),
          lince: Number(data.lince),
        };

        setCartas((prev) => [...prev, nuevaCarta]);
        setBorradoresCartas((prev) => ({ ...prev, [nuevaCarta.id]: nuevaCarta }));
        setNuevaNombre("");
        setNuevaExpansion("");
        setNuevaPrecio(50);
        setNuevaMiraflores(1);
        setNuevaLince(1);
        setAvisoAdminCarta(`Carta "${nuevaCarta.nombre}" añadida al catálogo.`);
      }
    );
  };

  const valorTotalInventario = cartas.reduce(
    (acc, c) => acc + c.precio * (c.miraflores + c.lince),
    0
  );
  const comisionesTotalesPagadas = encomiendas
    .filter((e) => e.comisionPagada)
    .reduce((acc, e) => acc + e.comisionServicio, 0);

  const haceSieteDias = ahoraMs > 0 ? ahoraMs - 7 * 24 * 60 * 60 * 1000 : 0;
  const custodiasSemana =
    ahoraMs > 0
      ? encomiendas.filter((e) => new Date(e.fechaRegistro).getTime() >= haceSieteDias)
      : encomiendas;
  const comisionesCobradasSemana = custodiasSemana
    .filter((e) => e.comisionPagada)
    .reduce((acc, e) => acc + e.comisionServicio, 0);
  const pendientesRecojoSemana = custodiasSemana.filter(
    (e) => e.estado !== "Entregado"
  ).length;
  const mirafloresALinceSemana = custodiasSemana.filter(
    (e) => e.origen === "Miraflores" && e.destino === "Lince"
  ).length;

  const encomiendasFiltradas = encomiendas.filter((enc) => {
    const texto = busquedaCustodia.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      enc.codigo.toLowerCase().includes(texto) ||
      enc.detalleCarta.toLowerCase().includes(texto) ||
      enc.vendedor.toLowerCase().includes(texto) ||
      enc.comprador.toLowerCase().includes(texto);

    const rutaActual = `${enc.origen}->${enc.destino}`;
    const coincideRuta = filtroRutaCustodia === "todas" || rutaActual === filtroRutaCustodia;

    const coincideEstado =
      filtroEstadoCustodia === "todos" ||
      (filtroEstadoCustodia === "activas" && enc.estado !== "Entregado") ||
      (filtroEstadoCustodia === "entregadas" && enc.estado === "Entregado");

    return coincideTexto && coincideRuta && coincideEstado;
  });

  const exportarCsvSemanal = () => {
    const encabezados = [
      "Codigo",
      "Fecha",
      "Detalle Declarado",
      "Vendedor",
      "Contacto Vendedor",
      "Comprador",
      "Contacto Comprador",
      "Origen",
      "Destino",
      "Comision (S/.)",
      "Comision Pagada",
      "Tiene Foto",
      "Estado",
    ];
    const filas = custodiasSemana.map((e) => [
      e.codigo,
      new Date(e.fechaRegistro).toLocaleDateString("es-PE"),
      `"${e.detalleCarta.replace(/"/g, '""')}"`,
      `"${e.vendedor.replace(/"/g, '""')}"`,
      e.contactoVendedor,
      `"${e.comprador.replace(/"/g, '""')}"`,
      e.contactoComprador,
      e.origen,
      e.destino,
      e.comisionServicio.toFixed(2),
      e.comisionPagada ? "Si" : "No",
      e.fotoUrl ? "Si" : "No",
      e.estado,
    ]);
    const csvContenido = [encabezados.join(","), ...filas.map((f) => f.join(","))].join("\n");
    const blob = new Blob([csvContenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `inti-tech-custodia-semanal.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const consultaLimpia = codigoConsulta.trim().toUpperCase();
  const custodiaMatch = encomiendas.find((e) => e.codigo.toUpperCase() === consultaLimpia);
  const indiceEstadoActual = custodiaMatch
    ? (ESTADOS_CUSTODIA as string[]).indexOf(custodiaMatch.estado)
    : -1;
  const infoPaqueteSeguimiento = custodiaMatch
    ? analizarDetallePaquete(custodiaMatch.detalleCarta)
    : null;

  return (
    <div className="min-h-screen bg-black text-amber-400 font-sans flex flex-col">
      <header className="border-b border-amber-600/40 bg-zinc-950 p-4 flex flex-col xl:flex-row justify-between items-center gap-4">
        <button
          type="button"
          onClick={() => {
            setAvisoSeccionExtra("");
            setVista("inicio");
          }}
          className="flex items-center gap-3 text-left group"
        >
          <div className="bg-amber-500 text-black font-extrabold text-xl px-3 py-1 rounded shadow group-hover:bg-amber-400 transition">
            IT
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider text-amber-500 group-hover:text-amber-400 transition">
              INTI TECH
            </h1>
            <p className="text-xs text-zinc-400">Trading Card Games • Miraflores & Lince</p>
          </div>
        </button>

        <nav className="flex gap-2 flex-wrap justify-center">
          <button
            onClick={() => {
              setAvisoSeccionExtra("");
              setVista("inicio");
            }}
            className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
              vista === "inicio" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
            }`}
          >
            Inicio
          </button>

          <button
            onClick={() => setVista("catalogo")}
            className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
              vista === "catalogo" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
            }`}
          >
            Catálogo ({cartas.length})
          </button>

          <button
            onClick={() => setVista("seguimiento")}
            className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
              vista === "seguimiento" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
            }`}
          >
            Seguir Pedido
          </button>

          {rol === "usuario" && (
            <button
              onClick={() => setVista("custodia")}
              className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
                vista === "custodia" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
              }`}
            >
              Dejar Carta / Paquete
            </button>
          )}

          {puedeVerStaff && (
            <button
              onClick={() => setVista("custodia")}
              className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
                vista === "custodia" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
              }`}
            >
              Custodia Clientes ({encomiendas.length})
            </button>
          )}

          {puedeVerAdmin && (
            <button
              onClick={() => setVista("admin")}
              className={`px-3.5 py-2 rounded text-sm font-semibold transition ${
                vista === "admin" ? "bg-amber-500 text-black" : "bg-zinc-900 text-amber-400 hover:bg-zinc-800"
              }`}
            >
              Panel Admin
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded">
          <span className="text-xs text-zinc-400">Nivel:</span>
          <select
            value={rol}
            onChange={(e) => cambiarRol(e.target.value as RolUsuario)}
            className="bg-zinc-950 border border-amber-600/40 rounded px-2 py-1 text-xs font-semibold text-amber-400 focus:outline-none"
          >
            <option value="usuario">Usuario (Cliente)</option>
            <option value="trabajador">Trabajador</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto w-full flex-1">
        {errorDb && (
          <div className="mb-6 p-4 rounded bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
            {errorDb}
          </div>
        )}

        {cargandoDb ? (
          <div className="text-center py-12 text-zinc-400 text-sm">
            Sincronizando datos con Supabase...
          </div>
        ) : (
          <>
            {vista === "inicio" && (
              <div className="space-y-12">
                <section className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-8 md:p-12 shadow-2xl">
                  <div className="max-w-3xl space-y-5">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Pokémon TCG • Magic: The Gathering • Lima
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
                      Tu tienda de cartas,{" "}
                      <span className="text-amber-400">torneos</span> y traslados en Lima
                    </h2>
                    <p className="text-sm md:text-base text-zinc-300 leading-relaxed">
                      Encuentra singles verificados, únete a las ligas semanales o deja tus cartas y paquetes cerrados para entrega segura entre Miraflores y Lince.
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setJuegoFiltro("todos");
                          setVista("catalogo");
                        }}
                        className="px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm transition shadow-lg"
                      >
                        Explorar Singles ({cartas.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVista("custodia")}
                        className="px-6 py-3 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-amber-400 border border-amber-500/50 font-bold text-sm transition"
                      >
                        {puedeVerStaff ? "Gestionar Custodias" : "Dejar Carta / Paquete"}
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={buscarDesdeInicio}
                    className="mt-8 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl"
                  >
                    <div className="flex-1">
                      <label className="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">
                        Rastreo rápido de envío o custodia
                      </label>
                      <input
                        type="text"
                        placeholder="Ingresa tu código (ej. CUST-2001)"
                        value={codigoRapidoInicio}
                        onChange={(e) => setCodigoRapidoInicio(e.target.value)}
                        className="w-full bg-black/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-white uppercase font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="sm:mt-5 px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-black text-amber-400 font-bold text-sm border border-amber-500/30 transition"
                    >
                      Rastrear QR / Estado
                    </button>
                  </form>
                </section>

                <section className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">¿Qué buscas hoy?</h3>
                    <p className="text-xs text-zinc-400">
                      Accesos directos a nuestras categorías y servicios en tienda
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setJuegoFiltro("Pokémon");
                        setVista("catalogo");
                      }}
                      className="text-left bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 hover:border-amber-500 rounded-xl p-5 space-y-2 transition group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-2xl">⚡</span>
                        <span className="text-[11px] font-bold text-amber-400 group-hover:translate-x-0.5 transition">
                          Ver singles →
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">Pokémon TCG Singles</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Ex, VMAX, VSTAR, ilustraciones raras y cartas meta listas para recoger en sede.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setJuegoFiltro("Magic");
                        setVista("catalogo");
                      }}
                      className="text-left bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 hover:border-amber-500 rounded-xl p-5 space-y-2 transition group"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-2xl">🔮</span>
                        <span className="text-[11px] font-bold text-amber-400 group-hover:translate-x-0.5 transition">
                          Ver singles →
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">Magic: The Gathering</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Staples para Commander, Modern y legacy con stock separado por tienda.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAvisoSeccionExtra(
                          "Sellados y Accesorios (Booster Boxes, Sleeves, Deck Boxes y Playmats) están en preparación para el catálogo digital; consúltalos en mostrador."
                        )
                      }
                      className="text-left bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/60 rounded-xl p-5 space-y-2 transition"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-2xl">📦</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          Pronto en web
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">Sellados y Accesorios</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Sobres, ETBs, micas protectoras, deck boxes y playmats para cuidar tus mazos.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAvisoSeccionExtra(
                          "Compra y Venta / Buylist: Trae tus cartas sueltas a Miraflores o Lince para tasación rápida en caja o cambio por crédito en tienda."
                        )
                      }
                      className="text-left bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/60 rounded-xl p-5 space-y-2 transition"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-2xl">🔄</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400">
                          En mostrador
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">Compra y Cambio (Buylist)</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Vende o intercambia tus cartas seleccionadas en tienda por efectivo o crédito.
                      </p>
                    </button>
                  </div>

                  {avisoSeccionExtra && (
                    <div className="bg-zinc-950 border border-amber-500/40 rounded-xl p-4 flex justify-between items-center gap-4 text-xs text-zinc-200">
                      <span>{avisoSeccionExtra}</span>
                      <button
                        type="button"
                        onClick={() => setAvisoSeccionExtra("")}
                        className="text-amber-400 hover:underline font-semibold shrink-0"
                      >
                        Cerrar
                      </button>
                    </div>
                  )}
                </section>

                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
                    <div>
                      <h3 className="text-xl font-bold text-white">Cartas Destacadas en Tienda</h3>
                      <p className="text-xs text-zinc-400">
                        Disponibilidad actualizada en nuestras vitrinas de Miraflores y Lince
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setJuegoFiltro("todos");
                        setVista("catalogo");
                      }}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 underline"
                    >
                      Ver todo el catálogo →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {cartasDestacadas.map((carta) => (
                      <div
                        key={carta.id}
                        className="bg-zinc-900 border border-amber-600/30 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500 transition"
                      >
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[11px] bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-semibold">
                              {carta.juego}
                            </span>
                            <span className="text-[11px] text-zinc-400">{carta.condicion}</span>
                          </div>
                          <div className="text-4xl text-center my-3 bg-zinc-950 py-5 rounded-lg border border-zinc-800">
                            {carta.imagen}
                          </div>
                          <h4 className="text-base font-bold text-white">{carta.nombre}</h4>
                          <p className="text-xs text-zinc-400">
                            {carta.expansion} • {carta.rareza}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-800">
                          <div className="flex justify-between items-center mb-2.5">
                            <span className="text-lg font-extrabold text-amber-400">
                              S/. {carta.precio.toFixed(2)}
                            </span>
                            <span className="text-[11px] text-zinc-400">{carta.idioma}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] text-center">
                            <div className="bg-zinc-950 p-1.5 rounded border border-zinc-800">
                              <span className="text-zinc-400 block">Miraflores</span>
                              <span className="font-bold text-white">{carta.miraflores} disp.</span>
                            </div>
                            <div className="bg-zinc-950 p-1.5 rounded border border-zinc-800">
                              <span className="text-zinc-400 block">Lince</span>
                              <span className="font-bold text-white">{carta.lince} disp.</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Torneos y Encuentros de la Semana</h3>
                    <p className="text-xs text-zinc-400">
                      Programación referencial de mesas y ligas en nuestras sedes
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {EVENTOS_SEMANA.map((ev) => (
                      <div
                        key={ev.titulo}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-400">{ev.dia}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-zinc-300">
                              {ev.badge}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-white">{ev.titulo}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">{ev.formato}</p>
                        </div>
                        <p className="text-[11px] text-zinc-300 pt-2 border-t border-zinc-800">
                          Sede: <span className="font-semibold text-white">{ev.sede}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8 space-y-5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                        Traslado inter-sede
                      </span>
                      <h3 className="text-xl font-bold text-white mt-0.5">
                        Custodia de cartas y paquetes cerrados entre sedes
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVista("custodia")}
                      className="text-xs px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold transition"
                    >
                      {puedeVerStaff ? "Ir a Custodia Clientes" : "Iniciar pre-registro"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4">
                      <span className="text-xs font-bold text-amber-400 block mb-1">1. Pre-registro con foto</span>
                      <p className="text-xs text-zinc-400">
                        Registra remitente, destinatario, cantidad declarada y foto del sobre o carta.
                      </p>
                    </div>
                    <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4">
                      <span className="text-xs font-bold text-amber-400 block mb-1">2. Recepción y QR</span>
                      <p className="text-xs text-zinc-400">
                        Entrega en origen, abona la comisión en caja y sigue el traslado con tu código.
                      </p>
                    </div>
                    <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4">
                      <span className="text-xs font-bold text-amber-400 block mb-1">3. Recojo en destino</span>
                      <p className="text-xs text-zinc-400">
                        El comprador recoge en la sede indicada cuando figure como <span className="text-white">Listo para recoger</span>.
                      </p>
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Nuestras Sedes en Lima</h3>
                    <p className="text-xs text-zinc-400">
                      Compra de singles, mesas de juego y recepción/entrega de paquetes
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-zinc-900 border border-amber-600/30 rounded-xl p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="text-lg font-bold text-white">Sede Miraflores</h4>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold">
                            Singles • Mesas • Custodia
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300">
                          Zona céntrica Miraflores, Lima
                        </p>
                        <p className="text-xs text-zinc-400">
                          Lun–Sáb 12:00 m. – 9:00 p.m. • Dom 1:00 p.m. – 7:00 p.m.
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setVista("catalogo")}
                          className="text-xs px-3.5 py-2 rounded bg-zinc-950 border border-zinc-700 text-white hover:border-amber-500 font-semibold"
                        >
                          Ver catálogo
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOrigenCustodia("Miraflores");
                            setDestinoCustodia("Lince");
                            setVista("custodia");
                          }}
                          className="text-xs px-3.5 py-2 rounded bg-amber-500/15 border border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-black font-semibold transition"
                        >
                          Enviar desde Miraflores
                        </button>
                      </div>
                    </div>

                    <div className="bg-zinc-900 border border-amber-600/30 rounded-xl p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="text-lg font-bold text-white">Sede Lince</h4>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold">
                            Singles • Torneos • Custodia
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300">
                          Zona céntrica Lince, Lima
                        </p>
                        <p className="text-xs text-zinc-400">
                          Lun–Sáb 12:00 m. – 9:00 p.m. • Dom 1:00 p.m. – 7:00 p.m.
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setVista("catalogo")}
                          className="text-xs px-3.5 py-2 rounded bg-zinc-950 border border-zinc-700 text-white hover:border-amber-500 font-semibold"
                        >
                          Ver catálogo
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOrigenCustodia("Lince");
                            setDestinoCustodia("Miraflores");
                            setVista("custodia");
                          }}
                          className="text-xs px-3.5 py-2 rounded bg-amber-500/15 border border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-black font-semibold transition"
                        >
                          Enviar desde Lince
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {vista === "catalogo" && (
              <div>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                  <input
                    type="text"
                    placeholder="Buscar por carta o expansión..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="bg-zinc-900 border border-amber-600/30 rounded px-4 py-2 text-white w-full md:w-96 focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex gap-2 w-full md:w-auto">
                    {["todos", "Pokémon", "Magic"].map((j) => (
                      <button
                        key={j}
                        onClick={() => setJuegoFiltro(j)}
                        className={`px-4 py-2 rounded capitalize text-sm font-medium border border-amber-600/30 ${
                          juegoFiltro === j ? "bg-amber-500 text-black font-bold" : "bg-zinc-900 text-white"
                        }`}
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {cartasFiltradas.map((carta) => (
                    <div
                      key={carta.id}
                      className="bg-zinc-900 border border-amber-600/30 rounded-lg p-4 flex flex-col justify-between hover:border-amber-500 transition"
                    >
                      <div>
                        <div className="text-4xl text-center mb-3 bg-zinc-950 py-6 rounded border border-zinc-800">
                          {carta.imagen}
                        </div>
                        <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">
                          {carta.juego}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-2">{carta.nombre}</h3>
                        <p className="text-xs text-zinc-400">
                          {carta.expansion} • {carta.rareza}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          Idioma: {carta.idioma} | Estado: {carta.condicion}
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-zinc-800">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-xl font-bold text-amber-400">S/. {carta.precio.toFixed(2)}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-center">
                          <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                            <span className="text-zinc-400 block">Miraflores</span>
                            <span className="font-bold text-white">{carta.miraflores} disp.</span>
                          </div>
                          <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                            <span className="text-zinc-400 block">Lince</span>
                            <span className="font-bold text-white">{carta.lince} disp.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {vista === "custodia" && (
              <div className="space-y-6">
                {rol === "usuario" && (
                  <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-6 max-w-3xl mx-auto">
                    <h2 className="text-xl font-bold text-white mb-1">
                      Pre-registro: Dejar Carta o Paquete para Traslado
                    </h2>
                    <p className="text-xs text-zinc-400 mb-5">
                      Llena este formulario antes de ir al mostrador. La comisión del servicio se paga al recepcionar en origen.
                    </p>

                    <form onSubmit={registrarCustodiaCliente} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Quien deja el envío (Vendedor)</label>
                        <input
                          type="text"
                          placeholder="Ej. Mateo Silva"
                          value={vendedorInput}
                          onChange={(e) => setVendedorInput(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">WhatsApp / Teléfono vendedor</label>
                        <input
                          type="text"
                          placeholder="Ej. 987654321"
                          value={contactoVendedorInput}
                          onChange={(e) => setContactoVendedorInput(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Quien recoge (Comprador)</label>
                        <input
                          type="text"
                          placeholder="Ej. Renzo Paredes"
                          value={compradorInput}
                          onChange={(e) => setCompradorInput(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">WhatsApp / Teléfono comprador</label>
                        <input
                          type="text"
                          placeholder="Ej. 912345678"
                          value={contactoCompradorInput}
                          onChange={(e) => setContactoCompradorInput(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Tipo de entrega</label>
                        <select
                          value={tipoPaqueteInput}
                          onChange={(e) => setTipoPaqueteInput(e.target.value as TipoPaqueteCustodia)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        >
                          <option value="Carta suelta">Carta suelta / verificada</option>
                          <option value="Paquete / Lote cerrado">Paquete / Sobre cerrado (varias cartas)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Cantidad aprox. de cartas</label>
                        <input
                          type="number"
                          min={1}
                          value={cantidadCartasInput}
                          onChange={(e) => setCantidadCartasInput(Number(e.target.value))}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs text-zinc-400 mb-1">
                          {tipoPaqueteInput === "Paquete / Lote cerrado"
                            ? "Contenido declarado por quien deja el paquete (la tienda recibe bulto cerrado)"
                            : "Nombre de la(s) carta(s)"}
                        </label>
                        <input
                          type="text"
                          placeholder={
                            tipoPaqueteInput === "Paquete / Lote cerrado"
                              ? "Ej. Sobre sellado — dice contener lote de 25 cartas Pokémon"
                              : "Ej. Giratina V Alt Art (Lost Origin)"
                          }
                          value={detalleCartaInput}
                          onChange={(e) => setDetalleCartaInput(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Comisión servicio tienda (S/.)</label>
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={comisionInput}
                          onChange={(e) => setComisionInput(Number(e.target.value))}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Sede donde dejas el paquete</label>
                        <select
                          value={origenCustodia}
                          onChange={(e) => {
                            const val = e.target.value as "Miraflores" | "Lince";
                            setOrigenCustodia(val);
                            setDestinoCustodia(val === "Miraflores" ? "Lince" : "Miraflores");
                          }}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        >
                          <option value="Miraflores">Miraflores</option>
                          <option value="Lince">Lince</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs text-zinc-400 mb-1">Sede donde recogen el paquete</label>
                        <select
                          value={destinoCustodia}
                          onChange={(e) => setDestinoCustodia(e.target.value as "Miraflores" | "Lince")}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                        >
                          <option value="Miraflores" disabled={origenCustodia === "Miraflores"}>
                            Miraflores
                          </option>
                          <option value="Lince" disabled={origenCustodia === "Lince"}>
                            Lince
                          </option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs text-zinc-400 mb-1">
                          Foto del paquete cerrado o carta (recomendada como respaldo)
                        </label>
                        <label className="flex flex-col items-center justify-center w-full bg-zinc-950 border border-dashed border-amber-500/40 hover:border-amber-500 rounded-lg p-4 cursor-pointer transition">
                          <span className="text-xs text-amber-400 font-semibold">
                            {nombreFotoInput
                              ? `Foto seleccionada: ${nombreFotoInput}`
                              : "Toca aquí para tomar foto o subir imagen"}
                          </span>
                          <span className="text-[11px] text-zinc-500 mt-1">JPG, PNG o WEBP</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={manejarSeleccionFoto}
                            className="hidden"
                          />
                        </label>
                        {fotoBase64Input && (
                          <div className="mt-3 flex items-center gap-3 bg-zinc-950 p-2.5 rounded border border-zinc-800">
                            <img
                              src={fotoBase64Input}
                              alt="Vista previa paquete"
                              className="w-20 h-20 object-cover rounded border border-zinc-700"
                            />
                            <div className="text-xs">
                              <p className="text-emerald-400 font-semibold">Foto lista para adjuntar</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setFotoBase64Input("");
                                  setNombreFotoInput("");
                                }}
                                className="text-red-400 hover:underline mt-1"
                              >
                                Quitar foto
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-2 flex flex-col gap-3 pt-2">
                        {errorCustodia && <p className="text-red-400 text-xs font-medium">{errorCustodia}</p>}
                        <button
                          type="submit"
                          disabled={guardandoCustodia}
                          className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold py-2.5 px-4 rounded text-sm transition"
                        >
                          {guardandoCustodia ? "Guardando en la nube..." : "Generar Pre-registro y Código"}
                        </button>
                      </div>
                    </form>

                    {ultimoCodigoCustodia && (
                      <div className="mt-5 p-4 rounded bg-zinc-950 border border-emerald-500/40 text-xs text-zinc-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <p className="text-emerald-400 font-bold text-sm">
                            Pre-registro guardado: {ultimoCodigoCustodia}
                          </p>
                          <p className="text-zinc-400 mt-1">
                            Muestra este código en el mostrador para pagar la comisión y entregar el paquete.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCodigoConsulta(ultimoCodigoCustodia);
                            setVista("seguimiento");
                          }}
                          className="px-3 py-2 rounded bg-amber-500 text-black font-bold"
                        >
                          Ver QR y Estado
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {puedeVerStaff && (
                  <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
                      <div>
                        <h2 className="text-xl font-bold text-white">
                          Custodia y Traslado de Cartas / Paquetes entre Clientes
                        </h2>
                        <p className="text-xs text-zinc-400 mt-1">
                          Sincronizado con Supabase. La comisión se cobra al recepcionar en origen.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={exportarCsvSemanal}
                        className="text-xs px-3.5 py-2 rounded bg-zinc-950 border border-amber-500/40 text-amber-400 hover:bg-zinc-800 font-semibold"
                      >
                        Descargar Reporte Semanal (.CSV)
                      </button>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                      <div className="bg-zinc-950 border border-zinc-800 rounded p-3">
                        <span className="text-[11px] text-zinc-400 block">Custodias (7 días)</span>
                        <span className="text-xl font-bold text-white">{custodiasSemana.length}</span>
                      </div>
                      <div className="bg-zinc-950 border border-zinc-800 rounded p-3">
                        <span className="text-[11px] text-zinc-400 block">Comisiones cobradas</span>
                        <span className="text-xl font-bold text-emerald-400">
                          S/. {comisionesCobradasSemana.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-zinc-950 border border-zinc-800 rounded p-3">
                        <span className="text-[11px] text-zinc-400 block">Pendientes de entrega</span>
                        <span className="text-xl font-bold text-amber-400">{pendientesRecojoSemana}</span>
                      </div>
                      <div className="bg-zinc-950 border border-zinc-800 rounded p-3">
                        <span className="text-[11px] text-zinc-400 block">Ruta Miraflores ➔ Lince</span>
                        <span className="text-xl font-bold text-white">
                          {mirafloresALinceSemana} / {custodiasSemana.length - mirafloresALinceSemana} Lince➔Mira.
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3 mb-5">
                      <input
                        type="text"
                        placeholder="Buscar por código (CUST-2001), contenido, vendedor o comprador..."
                        value={busquedaCustodia}
                        onChange={(e) => setBusquedaCustodia(e.target.value)}
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                      />
                      <div className="flex gap-2 flex-wrap">
                        {[
                          { id: "todas", label: "Todas rutas" },
                          { id: "Miraflores->Lince", label: "Miraflores ➔ Lince" },
                          { id: "Lince->Miraflores", label: "Lince ➔ Miraflores" },
                        ].map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setFiltroRutaCustodia(r.id)}
                            className={`text-xs px-3 py-2 rounded border font-medium ${
                              filtroRutaCustodia === r.id
                                ? "bg-amber-500 text-black border-amber-500 font-bold"
                                : "bg-zinc-950 text-zinc-300 border-zinc-700"
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {[
                          { id: "todos", label: "Todos" },
                          { id: "activas", label: "Activas" },
                          { id: "entregadas", label: "Entregadas" },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFiltroEstadoCustodia(f.id)}
                            className={`text-xs px-3 py-2 rounded border font-medium ${
                              filtroEstadoCustodia === f.id
                                ? "bg-amber-500 text-black border-amber-500 font-bold"
                                : "bg-zinc-950 text-zinc-300 border-zinc-700"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {avisoEstadoCustodia && (
                      <p className="text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-3 py-2 text-xs mb-4">
                        {avisoEstadoCustodia}
                      </p>
                    )}

                    <div className="space-y-4">
                      {encomiendasFiltradas.length === 0 ? (
                        <p className="text-center text-sm text-zinc-400 py-6 bg-zinc-950 rounded border border-zinc-800">
                          No hay registros de custodia que coincidan con el filtro actual.
                        </p>
                      ) : (
                        encomiendasFiltradas.map((enc) => {
                          const mostrarQr = qrAbiertoId === enc.id;
                          const urlQr = `${origenAppUrl}/?pedido=${encodeURIComponent(enc.codigo)}`;
                          const { esPaqueteCerrado, textoLimpio, etiqueta } = analizarDetallePaquete(
                            enc.detalleCarta
                          );

                          return (
                            <div key={enc.id} className="bg-zinc-950 p-4 rounded border border-zinc-800 space-y-4">
                              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                                <div className="flex items-start gap-3">
                                  {enc.fotoUrl && (
                                    <button
                                      type="button"
                                      onClick={() => setFotoModalUrl(enc.fotoUrl || null)}
                                      className="shrink-0 group relative"
                                      title="Ver foto adjunta"
                                    >
                                      <img
                                        src={enc.fotoUrl}
                                        alt={`Foto ${enc.codigo}`}
                                        className="w-16 h-16 object-cover rounded border border-amber-500/40 group-hover:border-amber-400"
                                      />
                                      <span className="block text-[10px] text-amber-400 mt-1 text-center">
                                        Ver foto
                                      </span>
                                    </button>
                                  )}

                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                                        {enc.codigo}
                                      </span>
                                      <span className="text-[11px] text-zinc-500">
                                        {new Date(enc.fechaRegistro).toLocaleDateString("es-PE")}
                                      </span>
                                      {etiqueta && (
                                        <span
                                          className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                                            esPaqueteCerrado
                                              ? "bg-orange-500/20 text-orange-300 border border-orange-500/40"
                                              : "bg-zinc-800 text-zinc-300"
                                          }`}
                                        >
                                          {etiqueta}
                                        </span>
                                      )}
                                      <span
                                        className={`text-xs px-2 py-0.5 rounded font-semibold ${
                                          enc.comisionPagada
                                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                            : "bg-red-500/15 text-red-400 border border-red-500/30"
                                        }`}
                                      >
                                        Comisión S/. {enc.comisionServicio.toFixed(2)}{" "}
                                        {enc.comisionPagada ? "(Pagada)" : "(Pendiente en origen)"}
                                      </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white pt-1">{textoLimpio}</h3>
                                    {esPaqueteCerrado && (
                                      <p className="text-[11px] text-orange-300/90">
                                        * Contenido declarado por el remitente; la tienda custodia el paquete cerrado sin verificar cartas internas.
                                      </p>
                                    )}
                                    <p className="text-xs text-zinc-400">
                                      Deja: <span className="text-white">{enc.vendedor}</span> ({enc.contactoVendedor}) •
                                      Recoge: <span className="text-white">{enc.comprador}</span> ({enc.contactoComprador})
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                      Ruta:{" "}
                                      <span className="bg-zinc-800 text-white px-2 py-0.5 rounded font-semibold">
                                        {enc.origen}
                                      </span>{" "}
                                      ➔{" "}
                                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-semibold">
                                        {enc.destino}
                                      </span>{" "}
                                      • Estado: <span className="text-amber-400 font-bold">{enc.estado}</span>
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-col items-start lg:items-end gap-2">
                                  <div className="flex gap-1.5 flex-wrap">
                                    <button
                                      type="button"
                                      onClick={() => solicitarAlternarComisionPagada(enc.id)}
                                      className={`text-xs px-2.5 py-1.5 rounded font-semibold border transition ${
                                        enc.comisionPagada
                                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                          : "bg-zinc-900 text-amber-300 border-amber-500/40 hover:bg-zinc-800"
                                      }`}
                                    >
                                      {enc.comisionPagada ? "✓ Comisión pagada" : "Marcar comisión pagada"}
                                    </button>
                                    {ESTADOS_CUSTODIA.map((est) => (
                                      <button
                                        key={est}
                                        type="button"
                                        onClick={() => solicitarActualizarEstadoCustodia(enc.id, est)}
                                        className={`text-xs px-2.5 py-1.5 rounded font-medium transition ${
                                          enc.estado === est
                                            ? "bg-amber-500 text-black font-bold"
                                            : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-700"
                                        }`}
                                      >
                                        {est}
                                      </button>
                                    ))}
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setQrAbiertoId(mostrarQr ? null : enc.id)}
                                      className="text-xs px-3 py-1.5 rounded bg-zinc-900 text-amber-400 hover:bg-zinc-800 border border-amber-500/40 font-semibold"
                                    >
                                      {mostrarQr ? "Ocultar QR" : "Ver QR de seguimiento"}
                                    </button>
                                    {puedeVerAdmin && (
                                      <button
                                        type="button"
                                        onClick={() => solicitarEliminarCustodiaAdmin(enc.id)}
                                        className="text-xs px-3 py-1.5 rounded bg-red-950/60 text-red-300 hover:bg-red-900/60 border border-red-500/40 font-semibold"
                                      >
                                        Anular registro
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {mostrarQr && (
                                <div className="pt-3 border-t border-zinc-800 flex flex-col sm:flex-row items-center gap-4 bg-zinc-900/60 p-3 rounded">
                                  <div className="bg-white p-2 rounded">
                                    <QRCodeSVG value={urlQr} size={100} bgColor="#ffffff" fgColor="#000000" />
                                  </div>
                                  <div className="text-xs text-zinc-300 space-y-1">
                                    <p className="font-bold text-amber-400">QR para comprador/vendedor ({enc.codigo})</p>
                                    <p className="text-zinc-400 break-all font-mono text-[11px]">{urlQr}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {vista === "seguimiento" && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-6">
                  <h2 className="text-xl font-bold mb-2 text-white">Seguimiento de Envío</h2>
                  <p className="text-sm text-zinc-400 mb-4">
                    Ingresa tu código de custodia (<span className="text-amber-400 font-mono">CUST-2001</span>) o escanea el QR entregado en tienda.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Ej. CUST-2001"
                      value={codigoConsulta}
                      onChange={(e) => setCodigoConsulta(e.target.value)}
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-4 py-2 text-white uppercase font-mono focus:outline-none focus:border-amber-500"
                    />
                    {puedeVerStaff && (
                      <div className="flex gap-2 flex-wrap">
                        {encomiendas
                          .filter((e) => e.estado !== "Entregado")
                          .slice(0, 3)
                          .map((e) => (
                            <button
                              key={e.id}
                              type="button"
                              onClick={() => setCodigoConsulta(e.codigo)}
                              className="text-xs px-3 py-2 rounded bg-zinc-950 border border-zinc-700 text-amber-300 hover:border-amber-500 font-mono"
                            >
                              {e.codigo}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {custodiaMatch && infoPaqueteSeguimiento ? (
                  <div className="bg-zinc-900 border border-amber-500/40 rounded-lg p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800 pb-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded">
                            Custodia entre Clientes • {custodiaMatch.codigo}
                          </span>
                          {infoPaqueteSeguimiento.etiqueta && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                                infoPaqueteSeguimiento.esPaqueteCerrado
                                  ? "bg-orange-500/20 text-orange-300 border border-orange-500/40"
                                  : "bg-zinc-800 text-zinc-300"
                              }`}
                            >
                              {infoPaqueteSeguimiento.etiqueta}
                            </span>
                          )}
                        </div>
                        <h3 className="text-2xl font-bold text-white mt-2">
                          {infoPaqueteSeguimiento.textoLimpio}
                        </h3>
                        {infoPaqueteSeguimiento.esPaqueteCerrado && (
                          <p className="text-[11px] text-orange-300/90 mt-1">
                            * Contenido declarado por el remitente; la tienda traslada el paquete cerrado sin verificar interior.
                          </p>
                        )}
                        <p className="text-xs text-zinc-400 mt-1">
                          Deja: <span className="text-white">{custodiaMatch.vendedor}</span> • Recoge:{" "}
                          <span className="text-white">{custodiaMatch.comprador}</span>
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          Ruta: <span className="text-white font-semibold">{custodiaMatch.origen}</span> ➔{" "}
                          <span className="text-amber-400 font-semibold">{custodiaMatch.destino}</span>
                        </p>
                      </div>

                      <div className="bg-zinc-950 p-3 rounded border border-zinc-800 flex flex-col items-center">
                        <QRCodeSVG
                          value={`${origenAppUrl}/?pedido=${encodeURIComponent(custodiaMatch.codigo)}`}
                          size={112}
                          bgColor="#ffffff"
                          fgColor="#000000"
                        />
                        <span className="text-[11px] text-zinc-400 mt-2">Escanea para abrir este estado</span>
                      </div>
                    </div>

                    {custodiaMatch.fotoUrl && (
                      <div className="bg-zinc-950 border border-zinc-800 rounded p-3 flex items-center gap-4">
                        <img
                          src={custodiaMatch.fotoUrl}
                          alt="Foto adjunta del paquete"
                          onClick={() => setFotoModalUrl(custodiaMatch.fotoUrl || null)}
                          className="w-24 h-24 object-cover rounded border border-amber-500/40 cursor-pointer"
                        />
                        <div className="text-xs">
                          <p className="text-amber-400 font-semibold">Foto adjuntada del paquete / carta</p>
                          <p className="text-zinc-400 mt-1">Toca la imagen para ampliarla.</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-zinc-400 mb-3">
                        Estado actual: <span className="text-amber-400 font-bold text-sm">{custodiaMatch.estado}</span>
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {ESTADOS_CUSTODIA.map((paso, idx) => {
                          const completado = idx <= indiceEstadoActual;
                          return (
                            <div
                              key={paso}
                              className={`p-3 rounded border text-center text-xs ${
                                completado
                                  ? "bg-amber-500/15 border-amber-500 text-amber-300 font-semibold"
                                  : "bg-zinc-950 border-zinc-800 text-zinc-500"
                              }`}
                            >
                              <span className="block text-[10px] opacity-75 mb-1">Paso {idx + 1}</span>
                              {paso}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 text-center text-sm text-zinc-400">
                    No se encontró ninguna custodia con el código <span className="text-white font-mono">{codigoConsulta}</span>.
                  </div>
                )}
              </div>
            )}

            {vista === "admin" && puedeVerAdmin && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-4">
                    <span className="text-xs text-zinc-400 block">Valor de inventario (Miraflores + Lince)</span>
                    <span className="text-2xl font-bold text-amber-400">S/. {valorTotalInventario.toFixed(2)}</span>
                  </div>
                  <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-4">
                    <span className="text-xs text-zinc-400 block">Total comisiones cobradas</span>
                    <span className="text-2xl font-bold text-emerald-400">S/. {comisionesTotalesPagadas.toFixed(2)}</span>
                  </div>
                  <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-4">
                    <span className="text-xs text-zinc-400 block">Cartas registradas en catálogo</span>
                    <span className="text-2xl font-bold text-white">{cartas.length}</span>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-6">
                  <h2 className="text-lg font-bold text-white mb-3">Agregar Nueva Carta al Catálogo</h2>
                  <form onSubmit={agregarCartaAdmin} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      placeholder="Nombre de la carta"
                      value={nuevaNombre}
                      onChange={(e) => setNuevaNombre(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    />
                    <select
                      value={nuevaJuego}
                      onChange={(e) => setNuevaJuego(e.target.value as "Pokémon" | "Magic")}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    >
                      <option value="Pokémon">Pokémon</option>
                      <option value="Magic">Magic</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Expansión"
                      value={nuevaExpansion}
                      onChange={(e) => setNuevaExpansion(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    />
                    <select
                      value={nuevaCondicion}
                      onChange={(e) => setNuevaCondicion(e.target.value as CondicionCarta)}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    >
                      {CONDICIONES_ES.map((cond) => (
                        <option key={cond} value={cond}>
                          {cond}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      placeholder="Precio S/."
                      value={nuevaPrecio}
                      onChange={(e) => setNuevaPrecio(Number(e.target.value))}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Stock Miraflores"
                      value={nuevaMiraflores}
                      onChange={(e) => setNuevaMiraflores(Number(e.target.value))}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Stock Lince"
                      value={nuevaLince}
                      onChange={(e) => setNuevaLince(Number(e.target.value))}
                      className="bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-white text-sm"
                    />
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-black font-bold py-2 px-4 rounded text-sm transition"
                    >
                      + Añadir carta
                    </button>
                  </form>
                  {errorAdminCarta && <p className="text-red-400 text-xs mt-2">{errorAdminCarta}</p>}
                  {avisoAdminCarta && <p className="text-emerald-400 text-xs mt-2">{avisoAdminCarta}</p>}
                </div>

                <div className="bg-zinc-900 border border-amber-600/30 rounded-lg p-6">
                  <h2 className="text-xl font-bold mb-2 text-white">Edición Rápida de Inventario y Precios</h2>
                  <p className="text-sm text-zinc-400 mb-6">
                    Edita los valores de una carta y presiona <strong>Guardar</strong> para confirmar el cambio.
                  </p>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-zinc-300">
                      <thead className="bg-zinc-950 text-amber-400 uppercase text-xs border-b border-zinc-800">
                        <tr>
                          <th className="p-3">Carta</th>
                          <th className="p-3">Juego</th>
                          <th className="p-3">Estado carta</th>
                          <th className="p-3">Precio (S/.)</th>
                          <th className="p-3 text-center">Miraflores</th>
                          <th className="p-3 text-center">Lince</th>
                          <th className="p-3 text-center">Total</th>
                          <th className="p-3 text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartas.map((c) => {
                          const borrador = borradoresCartas[c.id] || c;
                          const hayCambios =
                            borrador.precio !== c.precio ||
                            borrador.miraflores !== c.miraflores ||
                            borrador.lince !== c.lince ||
                            borrador.condicion !== c.condicion;

                          return (
                            <tr key={c.id} className="border-b border-zinc-800 hover:bg-zinc-950/50">
                              <td className="p-3 font-medium text-white">
                                {c.nombre} <span className="text-xs text-zinc-500">({c.expansion})</span>
                              </td>
                              <td className="p-3">{c.juego}</td>
                              <td className="p-3">
                                <select
                                  value={borrador.condicion}
                                  onChange={(e) =>
                                    editarBorradorCarta(c.id, "condicion", e.target.value as CondicionCarta)
                                  }
                                  className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                                >
                                  {CONDICIONES_ES.map((cond) => (
                                    <option key={cond} value={cond}>
                                      {cond}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-3">
                                <input
                                  type="number"
                                  min={0}
                                  step="0.5"
                                  value={borrador.precio}
                                  onChange={(e) => editarBorradorCarta(c.id, "precio", e.target.valueAsNumber)}
                                  className="w-24 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-amber-400 font-semibold"
                                />
                              </td>
                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  value={borrador.miraflores}
                                  onChange={(e) => editarBorradorCarta(c.id, "miraflores", e.target.valueAsNumber)}
                                  className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white text-center font-bold"
                                />
                              </td>
                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  value={borrador.lince}
                                  onChange={(e) => editarBorradorCarta(c.id, "lince", e.target.valueAsNumber)}
                                  className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white text-center font-bold"
                                />
                              </td>
                              <td className="p-3 text-center font-bold text-amber-400">
                                {borrador.miraflores + borrador.lince}
                              </td>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  disabled={!hayCambios}
                                  onClick={() => solicitarGuardarFilaCartaAdmin(c.id)}
                                  className={`text-xs px-3 py-1.5 rounded font-bold transition ${
                                    hayCambios
                                      ? "bg-amber-500 hover:bg-amber-400 text-black"
                                      : "bg-zinc-950 text-zinc-600 border border-zinc-800 cursor-not-allowed"
                                  }`}
                                >
                                  Guardar
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-zinc-900 bg-zinc-950 py-5 px-6 text-center text-xs text-zinc-500">
        INTI TECH • Trading Card Games • Miraflores & Lince, Lima
      </footer>

      {confirmacion && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-amber-500/50 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-amber-400 uppercase tracking-wide">
              ¿Estás seguro de realizar el siguiente cambio?
            </h3>
            <p className="text-sm text-zinc-200 leading-relaxed">{confirmacion.detalle}</p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={() => setConfirmacion(null)}
                className="px-4 py-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-sm font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={ejecutarConfirmacion}
                className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold"
              >
                {ejecutandoConfirmacion ? "Aplicando..." : "Aceptar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {fotoModalUrl && (
        <div
          onClick={() => setFotoModalUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-950 border border-amber-500/40 rounded-xl p-4 max-w-2xl w-full space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-amber-400">Foto adjunta del paquete / carta</span>
              <button
                type="button"
                onClick={() => setFotoModalUrl(null)}
                className="text-xs px-3 py-1 rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-700"
              >
                Cerrar
              </button>
            </div>
            <img
              src={fotoModalUrl}
              alt="Foto ampliada"
              className="w-full max-h-[75vh] object-contain rounded bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}