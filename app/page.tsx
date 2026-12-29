"use client";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "../lib/supabase";

// ============================================================================
// DATOS CONFIGURABLES DE TIENDA
// ============================================================================
const CONFIG_SEDES = {
  Miraflores: {
    whatsapp: "51989826899",
    whatsappVisible: "+51 989 826 899",
    direccion: "Calle Sor Tita 136, Of. 307 — Miraflores",
    referencia: "Oficina 307, Miraflores, Lima",
    horario: "Lunes a Sábado: 11:00 AM – 9:00 PM",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Calle+Sor+Tita+136+Miraflores+Lima",
  },
  Lince: {
    whatsapp: "51989826899",
    whatsappVisible: "+51 989 826 899",
    direccion: "Jr. Emilio Althaus 138, Sótano — Lince",
    referencia: "Sótano (altura Cdra. 18 Av. Arenales), Lince",
    horario: "Lunes a Sábado: 12:00 PM – 9:00 PM",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Jr.+Emilio+Althaus+138+Lince+Lima",
  },
};

type CondicionCarta =
  | "Como Nuevo"
  | "Ligeramente Usada"
  | "Algo Usada"
  | "Bastante Usada";

type CategoriaCatalogo =
  | "Carta suelta"
  | "Sellado / Booster"
  | "Precon / Mazo"
  | "Accesorios";

interface Carta {
  id: number;
  nombre: string;
  juego: "Pokémon" | "Magic";
  categoria: CategoriaCatalogo;
  expansion: string;
  rareza: string;
  idioma: string;
  condicion: CondicionCarta;
  precio: number;
  miraflores: number;
  lince: number;
  imagen: string;
}

interface ItemCarrito {
  producto: Carta;
  cantidad: number;
}

const CATEGORIAS_CATALOGO: CategoriaCatalogo[] = [
  "Carta suelta",
  "Sellado / Booster",
  "Precon / Mazo",
  "Accesorios",
];

const CARTAS_POPULARES_DEMO: Carta[] = [
  {
    id: -101,
    nombre: "Sol Ring",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Commander Masters",
    rareza: "Uncommon",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 12.0,
    miraflores: 6,
    lince: 5,
    imagen: "SR",
  },
  {
    id: -102,
    nombre: "Arcane Signet",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Commander Legends",
    rareza: "Common",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 8.0,
    miraflores: 8,
    lince: 6,
    imagen: "AS",
  },
  {
    id: -103,
    nombre: "Cyclonic Rift",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Ravnica Remastered",
    rareza: "Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 145.0,
    miraflores: 2,
    lince: 1,
    imagen: "CR",
  },
  {
    id: -104,
    nombre: "The One Ring",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Tales of Middle-earth",
    rareza: "Mythic Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 290.0,
    miraflores: 1,
    lince: 1,
    imagen: "OR",
  },
  {
    id: -105,
    nombre: "Force of Will",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Dominaria Remastered",
    rareza: "Mythic Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 280.0,
    miraflores: 1,
    lince: 0,
    imagen: "FW",
  },
  {
    id: -106,
    nombre: "Swords to Plowshares",
    juego: "Magic",
    categoria: "Carta suelta",
    expansion: "Dominaria Remastered",
    rareza: "Uncommon",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 10.0,
    miraflores: 5,
    lince: 4,
    imagen: "SP",
  },
  {
    id: -107,
    nombre: "Mazo Preconstruido Commander",
    juego: "Magic",
    categoria: "Precon / Mazo",
    expansion: "Edición Tienda",
    rareza: "Precon",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 185.0,
    miraflores: 4,
    lince: 3,
    imagen: "MTG",
  },
  {
    id: -108,
    nombre: "Dragapult ex",
    juego: "Pokémon",
    categoria: "Carta suelta",
    expansion: "Twilight Masquerade",
    rareza: "Double Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 45.0,
    miraflores: 3,
    lince: 4,
    imagen: "DP",
  },
  {
    id: -109,
    nombre: "Booster Pack Pokémon TCG",
    juego: "Pokémon",
    categoria: "Sellado / Booster",
    expansion: "Escudo y Espada / Escarlata",
    rareza: "Sellado",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 24.0,
    miraflores: 12,
    lince: 10,
    imagen: "PKM",
  },
  {
    id: -110,
    nombre: "Protectores Matte (100u)",
    juego: "Magic",
    categoria: "Accesorios",
    expansion: "Accesorios TCG",
    rareza: "Standard",
    idioma: "Universal",
    condicion: "Como Nuevo",
    precio: 38.0,
    miraflores: 7,
    lince: 6,
    imagen: "ACC",
  },
];

type EstadoCustodia =
  | "Pre-registrado"
  | "Recepcionado en origen"
  | "En tránsito"
  | "Listo para recoger"
  | "Entregado";

type RolUsuario = "usuario" | "trabajador" | "admin";
type VistaPublica =
  | "inicio"
  | "tienda"
  | "torneos"
  | "sedes"
  | "custodia_stock"
  | "mi_cuenta"
  | "panel";
type TabMiCuenta =
  | "resumen"
  | "custodias"
  | "compras"
  | "perfil"
  | "seguridad";
type TabGestion =
  | "inventario"
  | "custodias"
  | "traslados"
  | "torneos_admin"
  | "reportes"
  | "cuentas";

interface CuentaStaff {
  id: string;
  usuario: string;
  nombre: string;
  password: string;
  rol: "trabajador" | "admin";
  sede: "Miraflores" | "Lince";
  avatarUrl?: string;
  activo: boolean;
  ultimoAcceso?: string;
}

interface NoticiaTorneo {
  id: number;
  titulo: string;
  fechaEvento: string;
  sede: "Miraflores" | "Lince" | "Ambas";
  juego: string;
  descripcion: string;
  tiktokUrl?: string;
  facebookEmbed?: string;
  publicadoPor?: string;
}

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
  gestionadoPor?: string;
  clienteUserId?: string | null;
  clienteEmail?: string | null;
}

interface ConfirmacionPendiente {
  detalle: string;
  onConfirm: () => Promise<void>;
}

const SESSION_STORAGE_KEY = "intitech_staff_session_v1";
const CART_STORAGE_KEY = "intitech_carrito_v1";
const TIKTOK_OFICIAL_URL =
  "https://www.tiktok.com/@intitechcoleccionables?is_from_webapp=1&sender_device=pc";
const FACEBOOK_OFICIAL_URL =
  "https://www.facebook.com/profile.php?id=61580326075812";
const WHATSAPP_GENERAL_URL =
  "https://wa.me/51989826899?text=Hola%20Inti%20Tech%20Coleccionables%2C%20quisiera%20consultar%20por%20productos%2C%20stock%20o%20torneos.";
const FACEBOOK_POST_DESTACADO_SRC =
  "https://www.facebook.com/plugins/post.php?href=https%3A%2F%2Fwww.facebook.com%2Fpermalink.php%3Fstory_fbid%3Dpfbid02D4HSQqTS4EnnbNDhnR23h6aYBQoN3JPgN89G7HsRGhaKvWBtikxRZh6LgsgTVyAdl%26id%3D61580326075812&show_text=true&width=500";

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

const VISTAS_VALIDAS: VistaPublica[] = [
  "inicio",
  "tienda",
  "torneos",
  "sedes",
  "custodia_stock",
  "mi_cuenta",
  "panel",
];

const TABS_CUENTA_VALIDOS: TabMiCuenta[] = [
  "resumen",
  "custodias",
  "compras",
  "perfil",
  "seguridad",
];

const TABS_GESTION_VALIDOS: TabGestion[] = [
  "inventario",
  "custodias",
  "traslados",
  "torneos_admin",
  "reportes",
  "cuentas",
];

const CUENTAS_INICIALES: CuentaStaff[] = [
  {
    id: "acc-admin",
    usuario: "IntiAdmin",
    nombre: "Administrador Principal",
    password: "admin123",
    rol: "admin",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-nato",
    usuario: "IntiNato",
    nombre: "Renato",
    password: "inti123",
    rol: "trabajador",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-jorge",
    usuario: "IntiJorge",
    nombre: "Jorge",
    password: "inti123",
    rol: "trabajador",
    sede: "Lince",
    activo: true,
  },
];

const TORNEOS_INICIALES: NoticiaTorneo[] = [
  {
    id: -1,
    titulo: "Gran Torneo Skirmish de Riftbound",
    fechaEvento: "Sábados • 10:00 PM",
    sede: "Ambas",
    juego: "Riftbound TCG",
    descripcion:
      "Torneo competitivo Skirmish en vivo. Demuestra tu mazo, suma puntos en la tabla y llévate premios exclusivos de la tienda.",
    tiktokUrl:
      "https://www.tiktok.com/@intitechcoleccionables/video/7685519178706504981",
  },
];

function leerSesionStaffStorage(): CuentaStaff | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CuentaStaff;
    if (parsed?.usuario && parsed?.activo !== false) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
  return null;
}

function normalizarWhatsapp9(telefono: string): string {
  return telefono.replace(/\D/g, "").slice(-9);
}

function limpiarTelefonoPeru(telefono: string): string {
  const soloDigitos = telefono.replace(/\D/g, "");
  if (!soloDigitos) return CONFIG_SEDES.Miraflores.whatsapp;
  if (soloDigitos.length === 9 && soloDigitos.startsWith("9")) {
    return `51${soloDigitos}`;
  }
  return soloDigitos;
}

function construirUrlWhatsapp(telefono: string, mensaje: string): string {
  const num = limpiarTelefonoPeru(telefono);
  return `https://wa.me/${num}?text=${encodeURIComponent(mensaje)}`;
}

function extraerIdTikTok(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : null;
}

function normalizarSrcFacebook(input?: string): string | null {
  if (!input) return null;
  const limpio = input.trim();
  if (!limpio) return null;

  const iframeSrcMatch = limpio.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    return iframeSrcMatch[1];
  }

  if (limpio.includes("facebook.com/plugins/post.php")) {
    return limpio;
  }

  if (limpio.includes("facebook.com")) {
    return `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
      limpio
    )}&show_text=true&width=500`;
  }

  return null;
}

function ReproductorFacebook({ entrada }: { entrada: string }) {
  const src = normalizarSrcFacebook(entrada);
  if (!src) return null;

  return (
    <div className="w-full overflow-hidden rounded-lg border border-[#2c3344] bg-white">
      <iframe
        src={src}
        title="Publicación de Facebook Inti Tech Coleccionables"
        className="w-full h-[540px] sm:h-[600px] block"
        style={{ border: "none", overflow: "hidden" }}
        scrolling="no"
        frameBorder={0}
        allowFullScreen
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
      />
    </div>
  );
}

function ReproductorTikTok({ url }: { url: string }) {
  const [embedHtml, setEmbedHtml] = useState<string>("");
  const [cargandoEmbed, setCargandoEmbed] = useState<boolean>(true);
  const videoId = extraerIdTikTok(url);

  useEffect(() => {
    const controller = new AbortController();
    let activo = true;

    const cargarEmbed = async () => {
      setCargandoEmbed(true);
      setEmbedHtml("");

      try {
        const res = await fetch(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("oEmbed no disponible");
        const data = await res.json();
        if (activo && data?.html) {
          const sinScript = String(data.html).replace(
            /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            ""
          );
          setEmbedHtml(sinScript);
        }
      } catch {
        // Fallback automático al iframe v2 por ID
      } finally {
        if (activo) {
          setCargandoEmbed(false);
        }
      }
    };

    cargarEmbed();
    return () => {
      activo = false;
      controller.abort();
    };
  }, [url]);

  if (cargandoEmbed) {
    return (
      <div className="rounded-lg border border-[#2e323c] bg-[#0e1013] p-8 text-center text-xs text-[#9ca3af] animate-pulse">
        Cargando video de @intitechcoleccionables...
      </div>
    );
  }

  if (embedHtml) {
    return (
      <div className="pt-1">
        <div
          className="rounded-lg overflow-hidden border border-[#2e323c] bg-[#0e1013] [&>blockquote]:!m-0 [&>blockquote]:!w-full"
          dangerouslySetInnerHTML={{ __html: embedHtml }}
        />
      </div>
    );
  }

  if (videoId) {
    return (
      <div className="pt-1">
        <div className="rounded-lg overflow-hidden border border-[#2e323c] bg-black aspect-[9/16] w-full max-h-[540px]">
          <iframe
            src={`https://www.tiktok.com/embed/v2/${videoId}`}
            title="TikTok Inti Tech Coleccionables"
            className="w-full h-full"
            allow="encrypted-media; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  return null;
}

function ImagenCartaOficial({
  carta,
  compacta = false,
}: {
  carta: Carta;
  compacta?: boolean;
}) {
  const [urlImagen, setUrlImagen] = useState<string | null>(null);
  const [buscando, setBuscando] = useState<boolean>(true);
  const [errorCarga, setErrorCarga] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    let activo = true;

    const buscarImagen = async () => {
      setBuscando(true);
      setErrorCarga(false);
      setUrlImagen(null);

      if (carta.imagen && /^https?:\/\//i.test(carta.imagen.trim())) {
        if (activo) {
          setUrlImagen(carta.imagen.trim());
          setBuscando(false);
        }
        return;
      }

      if (carta.categoria !== "Carta suelta") {
        if (activo) {
          setUrlImagen(null);
          setBuscando(false);
        }
        return;
      }

      const nombreLimpio = carta.nombre
        .replace(/\b(ex|gx|vmax|vstar|v|holo|foil|alt art|full art)\b/gi, "")
        .trim();

      let encontrada: string | null = null;
      try {
        if (carta.juego === "Magic") {
          const res = await fetch(
            `https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(
              carta.nombre
            )}`,
            { signal: controller.signal }
          );
          if (res.ok) {
            const data = await res.json();
            encontrada = compacta
              ? data?.image_uris?.normal ||
                data?.card_faces?.[0]?.image_uris?.normal ||
                null
              : data?.image_uris?.large ||
                data?.card_faces?.[0]?.image_uris?.large ||
                null;
          }
        } else {
          const res = await fetch(
            `https://api.tcgdex.net/v2/en/cards?name=${encodeURIComponent(
              nombreLimpio || carta.nombre
            )}`,
            { signal: controller.signal }
          );
          if (res.ok) {
            const data = await res.json();
            const conImagen = Array.isArray(data)
              ? data.find((item: { image?: string }) => Boolean(item?.image))
              : null;
            const sufijo = compacta ? "low.webp" : "high.webp";
            encontrada = conImagen?.image ? `${conImagen.image}/${sufijo}` : null;
          }
        }
      } catch {
        // Fallback automático
      } finally {
        if (activo) {
          setUrlImagen(encontrada);
          setBuscando(false);
        }
      }
    };

    buscarImagen();
    return () => {
      activo = false;
      controller.abort();
    };
  }, [carta.id, carta.juego, carta.nombre, carta.imagen, carta.categoria, compacta]);

  const dimensiones = compacta ? "w-20 h-28" : "w-64 sm:w-72 aspect-[5/7]";
  const esUrlValida =
    Boolean(urlImagen) && /^https?:\/\//i.test(String(urlImagen));

  if (buscando) {
    return (
      <div
        className={`${dimensiones} rounded-md bg-[#121316] border border-[#2a2e39] flex items-center justify-center text-xs text-[#9ca3af] text-center px-3 animate-pulse shrink-0`}
      >
        Cargando...
      </div>
    );
  }

  if (!errorCarga && esUrlValida) {
    return (
      <img
        src={urlImagen as string}
        alt={carta.nombre}
        onError={() => setErrorCarga(true)}
        className={`${dimensiones} ${
          compacta ? "object-cover" : "object-contain bg-[#0c0d10] p-1.5"
        } rounded-md border border-[#2f333e] shrink-0`}
      />
    );
  }

  const siglas =
    carta.imagen && !/^https?:\/\//i.test(carta.imagen)
      ? carta.imagen
      : carta.nombre.slice(0, 3).toUpperCase();

  return (
    <div
      className={`${dimensiones} rounded-md bg-[#15171d] border border-[#2e323c] flex flex-col items-center justify-center gap-1 shrink-0`}
    >
      <span
        className={
          compacta
            ? "text-lg font-black text-[#e5b54f]"
            : "text-4xl font-black text-[#e5b54f]"
        }
      >
        {siglas}
      </span>
      <span className="text-[10px] uppercase tracking-wider text-[#9ca3af] font-bold px-1 text-center">
        {carta.categoria === "Carta suelta" ? carta.juego : carta.categoria}
      </span>
    </div>
  );
}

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
    comisionServicio: Number(row.comision_servicio ?? 0),
    comisionPagada: Boolean(row.comision_pagada),
    montoCobro: Number(row.monto_cobro ?? 0),
    origen: (row.origen as "Miraflores" | "Lince") || "Miraflores",
    destino: (row.destino as "Miraflores" | "Lince") || "Lince",
    estado: (row.estado as EstadoCustodia) || "Pre-registrado",
    fotoUrl: row.foto_url ? String(row.foto_url) : undefined,
    gestionadoPor: row.gestionado_por ? String(row.gestionado_por) : undefined,
    clienteUserId: row.cliente_user_id ? String(row.cliente_user_id) : null,
    clienteEmail: row.cliente_email ? String(row.cliente_email) : null,
  };
}

function analizarDetallePaquete(detalle: string) {
  const esPaqueteCerrado = detalle.startsWith("[PAQUETE");
  const textoLimpio =
    detalle.replace(/^\[[^\]]*\]\s*/i, "").trim() ||
    detalle.match(/^\[([^\]]+)\]/)?.[1] ||
    detalle;
  const etiqueta = detalle.match(/^\[([^\]]+)\]/)?.[1] || null;
  return { esPaqueteCerrado, textoLimpio, etiqueta };
}

function comprimirImagen(file: File, maxAncho = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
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

function EmblemaIntiTech({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-md bg-[#181a20] border border-[#d4a23c]/60 flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-[#e5b54f]"
          fill="currentColor"
        >
          <circle cx="12" cy="12" r="4.5" />
          <path
            d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <span className="block font-black tracking-wider text-sm sm:text-base text-white">
          INTI TECH
        </span>
        <span className="block text-[9px] font-bold tracking-[0.24em] text-[#d4a23c] mt-0.5">
          {compact ? "PANEL INTERNO" : "COLECCIONABLES"}
        </span>
      </div>
    </div>
  );
}

export default function IntiTechApp() {
  // Cuentas y sesión Staff / Admin
  const [cuentasStaff, setCuentasStaff] =
    useState<CuentaStaff[]>(CUENTAS_INICIALES);
  const [cuentaActiva, setCuentaActiva] = useState<CuentaStaff | null>(null);
  const [modalLoginOpen, setModalLoginOpen] = useState<boolean>(false);
  const [pestañaModalLogin, setPestañaModalLogin] = useState<
    "cliente" | "staff"
  >("cliente");
  const [usuarioLogin, setUsuarioLogin] = useState<string>("IntiNato");
  const [passwordLogin, setPasswordLogin] = useState<string>("");
  const [errorLogin, setErrorLogin] = useState<string>("");

  // Auth de Cliente
  const [usuarioCliente, setUsuarioCliente] = useState<User | null>(null);
  const [modoAccesoCliente, setModoAccesoCliente] = useState<
    "invitado" | "google" | "correo"
  >("invitado");
  const [modoAuthCorreo, setModoAuthCorreo] = useState<"login" | "registro">(
    "login"
  );
  const [correoClienteInput, setCorreoClienteInput] = useState<string>("");
  const [claveClienteInput, setClaveClienteInput] = useState<string>("");
  const [whatsappRegistroInput, setWhatsappRegistroInput] = useState<string>("");
  const [cargandoAuthCliente, setCargandoAuthCliente] = useState<boolean>(false);
  const [avisoAuthCliente, setAvisoAuthCliente] = useState<string>("");
  const [errorAuthCliente, setErrorAuthCliente] = useState<string>("");

  // Onboarding obligatorio de WhatsApp (Punto 2)
  const [modalCompletarWhatsapp, setModalCompletarWhatsapp] =
    useState<boolean>(false);
  const [whatsappOnboardingInput, setWhatsappOnboardingInput] =
    useState<string>("");
  const [guardandoWhatsappOnboarding, setGuardandoWhatsappOnboarding] =
    useState<boolean>(false);

  // Carrito de compras (Punto 7)
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [carritoAbierto, setCarritoAbierto] = useState<boolean>(false);
  const [sedeCarrito, setSedeCarrito] = useState<"Miraflores" | "Lince">(
    "Miraflores"
  );
  const [nombrePedidoCarrito, setNombrePedidoCarrito] = useState<string>("");

  // Mi Cuenta
  const [tabMiCuenta, setTabMiCuenta] = useState<TabMiCuenta>("resumen");
  const [filtroCustodiasCliente, setFiltroCustodiasCliente] = useState<
    "todas" | "activas" | "listas" | "entregadas"
  >("todas");
  const [clienteNombrePerfil, setClienteNombrePerfil] = useState<string>("");
  const [clienteWhatsappPerfil, setClienteWhatsappPerfil] = useState<string>("");
  const [clienteSedePreferida, setClienteSedePreferida] = useState<
    "Miraflores" | "Lince"
  >("Miraflores");
  const [guardandoPerfilCliente, setGuardandoPerfilCliente] =
    useState<boolean>(false);
  const [avisoPerfilCliente, setAvisoPerfilCliente] = useState<string>("");
  const [errorPerfilCliente, setErrorPerfilCliente] = useState<string>("");
  const [clienteNuevaClave, setClienteNuevaClave] = useState<string>("");
  const [clienteConfirmarClave, setClienteConfirmarClave] = useState<string>("");
  const [guardandoClaveCliente, setGuardandoClaveCliente] =
    useState<boolean>(false);
  const [avisoClaveCliente, setAvisoClaveCliente] = useState<string>("");
  const [errorClaveCliente, setErrorClaveCliente] = useState<string>("");
  const [qrCustodiaModal, setQrCustodiaModal] =
    useState<EncomiendaCliente | null>(null);

  // Modal Mi Perfil (Staff)
  const [modalPerfilOpen, setModalPerfilOpen] = useState<boolean>(false);
  const [perfilNombreDraft, setPerfilNombreDraft] = useState<string>("");
  const [perfilSedeDraft, setPerfilSedeDraft] = useState<
    "Miraflores" | "Lince"
  >("Miraflores");
  const [perfilAvatarDraft, setPerfilAvatarDraft] = useState<string>("");
  const [nuevaClavePerfil, setNuevaClavePerfil] = useState<string>("");
  const [confirmarClavePerfil, setConfirmarClavePerfil] = useState<string>("");
  const [avisoPerfil, setAvisoPerfil] = useState<string>("");
  const [errorPerfil, setErrorPerfil] = useState<string>("");

  // Admin cuentas
  const [nuevoUsuarioStaff, setNuevoUsuarioStaff] = useState<string>("");
  const [nuevoNombreStaff, setNuevoNombreStaff] = useState<string>("");
  const [nuevoPasswordStaff, setNuevoPasswordStaff] =
    useState<string>("inti123");
  const [nuevoRolStaff, setNuevoRolStaff] = useState<"trabajador" | "admin">(
    "trabajador"
  );
  const [nuevaSedeStaff, setNuevaSedeStaff] = useState<"Miraflores" | "Lince">(
    "Miraflores"
  );
  const [avisoCuentaAdmin, setAvisoCuentaAdmin] = useState<string>("");
  const [errorCuentaAdmin, setErrorCuentaAdmin] = useState<string>("");

  // Torneos
  const [torneosNoticias, setTorneosNoticias] =
    useState<NoticiaTorneo[]>(TORNEOS_INICIALES);
  const [torneoTituloInput, setTorneoTituloInput] = useState<string>("");
  const [torneoFechaInput, setTorneoFechaInput] = useState<string>("");
  const [torneoSedeInput, setTorneoSedeInput] = useState<
    "Miraflores" | "Lince" | "Ambas"
  >("Miraflores");
  const [torneoJuegoInput, setTorneoJuegoInput] =
    useState<string>("Riftbound TCG");
  const [torneoDescInput, setTorneoDescInput] = useState<string>("");
  const [torneoTiktokInput, setTorneoTiktokInput] = useState<string>("");
  const [torneoFacebookInput, setTorneoFacebookInput] = useState<string>("");
  const [avisoTorneoAdmin, setAvisoTorneoAdmin] = useState<string>("");
  const [errorTorneoAdmin, setErrorTorneoAdmin] = useState<string>("");
  const [filtroJuegoArena, setFiltroJuegoArena] = useState<string>("todos");

  // Navegación
  const [vistaPublica, setVistaPublica] = useState<VistaPublica>("inicio");
  const [tabGestion, setTabGestion] = useState<TabGestion>("custodias");
  const [tabModuloPublico, setTabModuloPublico] = useState<
    "consultar" | "preregistro" | "historial"
  >("consultar");

  const [toastMsg, setToastMsg] = useState<string>("");

  const [juegoFiltro, setJuegoFiltro] = useState<string>("todos");
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>("todas");
  const [sedeFiltroPublico, setSedeFiltroPublico] = useState<string>("todas");
  const [busqueda, setBusqueda] = useState<string>("");
  const [cartaDetalleModal, setCartaDetalleModal] = useState<Carta | null>(null);

  const [cartas, setCartas] = useState<Carta[]>([]);
  const [borradoresCartas, setBorradoresCartas] = useState<
    Record<number, Carta>
  >({});
  const [encomiendas, setEncomiendas] = useState<EncomiendaCliente[]>([]);
  const [cargandoDb, setCargandoDb] = useState<boolean>(true);
  const [errorDb, setErrorDb] = useState<string>("");

  const [confirmacion, setConfirmacion] =
    useState<ConfirmacionPendiente | null>(null);
  const [ejecutandoConfirmacion, setEjecutandoConfirmacion] =
    useState<boolean>(false);

  // Custodia
  const [compradorInput, setCompradorInput] = useState<string>("");
  const [contactoCompradorInput, setContactoCompradorInput] =
    useState<string>("");
  const [origenCustodia, setOrigenCustodia] = useState<"Miraflores" | "Lince">(
    "Miraflores"
  );
  const [destinoCustodia, setDestinoCustodia] = useState<
    "Miraflores" | "Lince"
  >("Lince");
  const [fotoBase64Input, setFotoBase64Input] = useState<string>("");
  const [nombreFotoInput, setNombreFotoInput] = useState<string>("");
  const [errorCustodia, setErrorCustodia] = useState<string>("");
  const [ultimoCodigoCustodia, setUltimoCodigoCustodia] = useState<string>("");
  const [guardandoCustodia, setGuardandoCustodia] = useState<boolean>(false);
  const [codigoGeneradoPaso1, setCodigoGeneradoPaso1] = useState<string>("");
  const [idCustodiaPaso1, setIdCustodiaPaso1] = useState<number | null>(null);

  // Panel Custodias
  const [busquedaCustodia, setBusquedaCustodia] = useState<string>("");
  const [filtroSedeGestion, setFiltroSedeGestion] = useState<
    "todas" | "Miraflores" | "Lince"
  >("todas");
  const [filtroEstadoCustodia, setFiltroEstadoCustodia] =
    useState<string>("todos");
  const [avisoEstadoCustodia, setAvisoEstadoCustodia] = useState<string>("");
  const [custodiaSeleccionadaId, setCustodiaSeleccionadaId] = useState<
    number | null
  >(null);
  const [modalDetalleCustodiaId, setModalDetalleCustodiaId] = useState<
    number | null
  >(null);
  const [estadoDraftDetalle, setEstadoDraftDetalle] =
    useState<EstadoCustodia>("Pre-registrado");
  const [comisionModalInput, setComisionModalInput] = useState<number>(5.0);
  const [idsSeleccionados, setIdsSeleccionados] = useState<number[]>([]);
  const [modalNuevaCustodiaStaff, setModalNuevaCustodiaStaff] =
    useState<boolean>(false);

  // Nueva carta/producto admin
  const [nuevaNombre, setNuevaNombre] = useState<string>("");
  const [nuevaJuego, setNuevaJuego] = useState<"Pokémon" | "Magic">("Magic");
  const [nuevaCategoria, setNuevaCategoria] =
    useState<CategoriaCatalogo>("Carta suelta");
  const [nuevaExpansion, setNuevaExpansion] = useState<string>("");
  const [nuevaCondicion, setNuevaCondicion] =
    useState<CondicionCarta>("Como Nuevo");
  const [nuevaPrecio, setNuevaPrecio] = useState<number>(50);
  const [nuevaMiraflores, setNuevaMiraflores] = useState<number>(1);
  const [nuevaLince, setNuevaLince] = useState<number>(1);
  const [errorAdminCarta, setErrorAdminCarta] = useState<string>("");
  const [avisoAdminCarta, setAvisoAdminCarta] = useState<string>("");

  const [codigoConsulta, setCodigoConsulta] = useState<string>("CUST-2001");
  const [fotoModalUrl, setFotoModalUrl] = useState<string | null>(null);
  const [origenAppUrl, setOrigenAppUrl] = useState<string>(
    "http://localhost:3000"
  );
  const [ahoraMs, setAhoraMs] = useState<number>(0);

  const rol: RolUsuario = cuentaActiva ? cuentaActiva.rol : "usuario";
  const puedeVerStaff = rol === "trabajador" || rol === "admin";
  const puedeVerAdmin = rol === "admin";

  const mostrarToast = (msg: string) => setToastMsg(msg);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Persistir carrito en localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ItemCarrito[];
        if (Array.isArray(parsed)) setCarrito(parsed);
      }
    } catch {
      // Ignorar
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carrito));
  }, [carrito]);

  const agregarAlCarrito = (producto: Carta, cantidad = 1) => {
    setCarrito((prev) => {
      const idx = prev.findIndex((i) => i.producto.id === producto.id);
      if (idx >= 0) {
        const copia = [...prev];
        copia[idx] = {
          ...copia[idx],
          cantidad: copia[idx].cantidad + cantidad,
        };
        return copia;
      }
      return [...prev, { producto, cantidad }];
    });
    mostrarToast(`Agregado: ${producto.nombre}`);
  };

  const cambiarCantidadCarrito = (id: number, delta: number) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.producto.id === id
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalItemsCarrito = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  const totalPrecioCarrito = carrito.reduce(
    (acc, i) => acc + i.producto.precio * i.cantidad,
    0
  );

  const enviarCarritoPorWhatsapp = () => {
    if (carrito.length === 0) return;
    const sedeInfo = CONFIG_SEDES[sedeCarrito];
    const lineas = carrito.map(
      (i) =>
        `• ${i.cantidad}x ${i.producto.nombre} (${i.producto.categoria}) — S/. ${(
          i.producto.precio * i.cantidad
        ).toFixed(2)}`
    );
    const clienteTxt =
      nombrePedidoCarrito.trim() ||
      clienteNombrePerfil.trim() ||
      usuarioCliente?.email ||
      "Cliente";
    const msg = [
      `Hola Inti Tech (${sedeCarrito}), soy ${clienteTxt}. Quiero reservar este pedido:`,
      ...lineas,
      `Total estimado: S/. ${totalPrecioCarrito.toFixed(2)}`,
    ].join("\n");
    window.open(construirUrlWhatsapp(sedeInfo.whatsapp, msg), "_blank");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalLoginOpen(false);
        setModalPerfilOpen(false);
        setModalNuevaCustodiaStaff(false);
        setModalDetalleCustodiaId(null);
        setCartaDetalleModal(null);
        setQrCustodiaModal(null);
        setFotoModalUrl(null);
        setCarritoAbierto(false);
        setConfirmacion(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const sincronizarUrl = (
    nextVista: VistaPublica,
    nextCuentaTab: TabMiCuenta = tabMiCuenta,
    nextPanelTab: TabGestion = tabGestion,
    nextCustodiaTab: "consultar" | "preregistro" | "historial" = tabModuloPublico
  ) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (nextVista === "inicio") {
      params.delete("vista");
      params.delete("seccion");
    } else {
      params.set("vista", nextVista);
      params.delete("seccion");
    }
    if (nextVista === "mi_cuenta") params.set("tab", nextCuentaTab);
    else params.delete("tab");
    if (nextVista === "panel") params.set("panelTab", nextPanelTab);
    else params.delete("panelTab");
    if (nextVista === "custodia_stock") params.set("custodiaTab", nextCustodiaTab);
    else params.delete("custodiaTab");
    const qs = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}`
    );
  };

  const irVista = (nextVista: VistaPublica) => {
    setVistaPublica(nextVista);
    sincronizarUrl(nextVista);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const ejecutarMatchRetroactivo = async (
    user: User,
    whatsappRaw: string
  ): Promise<number> => {
    const tel9 = normalizarWhatsapp9(whatsappRaw);
    if (tel9.length < 9) return 0;
    const { data: cantidad, error } = await supabase.rpc(
      "vincular_custodias_por_whatsapp",
      { p_user_id: user.id, p_email: user.email || "", p_whatsapp: tel9 }
    );
    if (error) return 0;
    const { data: custodiasDb } = await supabase
      .from("custodias")
      .select("*")
      .order("id", { ascending: false });
    if (custodiasDb) setEncomiendas(custodiasDb.map(mapearCustodiaDesdeDb));
    return Number(cantidad || 0);
  };

  const sincronizarMetadataCliente = (user: User | null) => {
    if (!user) return;
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const nombreMeta = String(
      meta.nombre_completo || meta.full_name || meta.name || ""
    );
    const whatsappMeta = normalizarWhatsapp9(String(meta.whatsapp || ""));
    const sedeMeta = meta.sede_preferida === "Lince" ? "Lince" : "Miraflores";
    setClienteNombrePerfil(nombreMeta);
    setClienteWhatsappPerfil(whatsappMeta);
    setClienteSedePreferida(sedeMeta);
    setOrigenCustodia(sedeMeta);
    setSedeCarrito(sedeMeta);
    if (whatsappMeta.length < 9) {
      setWhatsappOnboardingInput(whatsappMeta);
      setModalCompletarWhatsapp(true);
    } else {
      setModalCompletarWhatsapp(false);
    }
  };

  const abrirMiCuenta = (tab: TabMiCuenta = "resumen") => {
    setTabMiCuenta(tab);
    setVistaPublica("mi_cuenta");
    sincronizarUrl("mi_cuenta", tab);
  };

  const guardarSesionLocal = (cuenta: CuentaStaff | null) => {
    if (typeof window === "undefined") return;
    if (!cuenta) window.localStorage.removeItem(SESSION_STORAGE_KEY);
    else window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(cuenta));
  };

  const pedirConfirmacion = (
    detalle: string,
    onConfirm: () => Promise<void>
  ) => {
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

  const copiarTexto = (texto: string, etiqueta = "Copiado") => {
    navigator.clipboard?.writeText(texto);
    mostrarToast(`${etiqueta}: ${texto}`);
  };

  const iniciarSesionGoogleCliente = async () => {
    setErrorAuthCliente("");
    setCargandoAuthCliente(true);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/?vista=mi_cuenta&tab=resumen`
        : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    setCargandoAuthCliente(false);
    if (error) setErrorAuthCliente(error.message);
  };

  const enviarAuthCorreoCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAuthCliente("");
    setAvisoAuthCliente("");
    const emailLimpio = correoClienteInput.trim();
    const passLimpia = claveClienteInput.trim();
    const tel9 = normalizarWhatsapp9(whatsappRegistroInput);
    if (!emailLimpio || passLimpia.length < 6) {
      setErrorAuthCliente("Correo o contraseña inválidos.");
      return;
    }
    if (modoAuthCorreo === "registro" && tel9.length < 9) {
      setErrorAuthCliente("Ingresa tu WhatsApp de 9 dígitos.");
      return;
    }
    setCargandoAuthCliente(true);
    if (modoAuthCorreo === "registro") {
      const { data, error } = await supabase.auth.signUp({
        email: emailLimpio,
        password: passLimpia,
        options: { data: { whatsapp: tel9 } },
      });
      setCargandoAuthCliente(false);
      if (error) {
        setErrorAuthCliente(error.message);
        return;
      }
      if (data.user) {
        setUsuarioCliente(data.user);
        setModoAccesoCliente("correo");
        sincronizarMetadataCliente(data.user);
        if (data.session) {
          await ejecutarMatchRetroactivo(data.user, tel9);
          setModalLoginOpen(false);
          abrirMiCuenta("resumen");
          return;
        }
      }
      setAvisoAuthCliente("Revisa tu correo para confirmar la cuenta.");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailLimpio,
        password: passLimpia,
      });
      setCargandoAuthCliente(false);
      if (error) {
        setErrorAuthCliente(error.message);
        return;
      }
      if (data.user) {
        setUsuarioCliente(data.user);
        setModoAccesoCliente("correo");
        sincronizarMetadataCliente(data.user);
        setModalLoginOpen(false);
        abrirMiCuenta("resumen");
      }
    }
  };

  const guardarWhatsappOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioCliente) return;
    const tel9 = normalizarWhatsapp9(whatsappOnboardingInput);
    if (tel9.length < 9) {
      mostrarToast("Ingresa un número de 9 dígitos.");
      return;
    }
    setGuardandoWhatsappOnboarding(true);
    const { data, error } = await supabase.auth.updateUser({
      data: { whatsapp: tel9 },
    });
    setGuardandoWhatsappOnboarding(false);
    if (error) {
      mostrarToast(error.message);
      return;
    }
    const userAct = data.user || usuarioCliente;
    setUsuarioCliente(userAct);
    setClienteWhatsappPerfil(tel9);
    setModalCompletarWhatsapp(false);
    const vinculados = await ejecutarMatchRetroactivo(userAct, tel9);
    mostrarToast(
      vinculados > 0
        ? `Vinculados ${vinculados} paquete(s).`
        : "WhatsApp guardado."
    );
  };

  const guardarPerfilCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioCliente) return;
    const tel9 = normalizarWhatsapp9(clienteWhatsappPerfil);
    if (tel9.length < 9) {
      setErrorPerfilCliente("Ingresa un WhatsApp de 9 dígitos.");
      return;
    }
    setGuardandoPerfilCliente(true);
    const { data, error } = await supabase.auth.updateUser({
      data: {
        nombre_completo: clienteNombrePerfil.trim(),
        whatsapp: tel9,
        sede_preferida: clienteSedePreferida,
      },
    });
    setGuardandoPerfilCliente(false);
    if (error) {
      setErrorPerfilCliente(error.message);
      return;
    }
    const userAct = data.user || usuarioCliente;
    setUsuarioCliente(userAct);
    setClienteWhatsappPerfil(tel9);
    setOrigenCustodia(clienteSedePreferida);
    setSedeCarrito(clienteSedePreferida);
    await ejecutarMatchRetroactivo(userAct, tel9);
    setAvisoPerfilCliente("Perfil guardado.");
  };

  const cambiarClaveCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (clienteNuevaClave.trim().length < 6) {
      setErrorClaveCliente("Mínimo 6 caracteres.");
      return;
    }
    if (clienteNuevaClave.trim() !== clienteConfirmarClave.trim()) {
      setErrorClaveCliente("No coinciden.");
      return;
    }
    setGuardandoClaveCliente(true);
    const { error } = await supabase.auth.updateUser({
      password: clienteNuevaClave.trim(),
    });
    setGuardandoClaveCliente(false);
    if (error) setErrorClaveCliente(error.message);
    else {
      setClienteNuevaClave("");
      setClienteConfirmarClave("");
      setAvisoClaveCliente("Contraseña actualizada.");
    }
  };

  const cerrarSesionCliente = async () => {
    await supabase.auth.signOut();
    setUsuarioCliente(null);
    setModalCompletarWhatsapp(false);
    if (vistaPublica === "mi_cuenta") irVista("inicio");
  };

  const sincronizarCuentaEnDb = async (cuenta: CuentaStaff) => {
    const { error } = await supabase.from("cuentas_staff").upsert(
      [
        {
          id: cuenta.id,
          usuario: cuenta.usuario,
          nombre: cuenta.nombre,
          password: cuenta.password,
          rol: cuenta.rol,
          sede: cuenta.sede,
          avatar_url: cuenta.avatarUrl || null,
          activo: cuenta.activo,
          ultimo_acceso: cuenta.ultimoAcceso || null,
        },
      ],
      { onConflict: "usuario" }
    );
    return !error;
  };

  const iniciarSesionStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLogin("");
    const userLimpio = usuarioLogin.trim().toLowerCase();
    const passLimpia = passwordLogin.trim();
    const encontrada =
      cuentasStaff.find(
        (c) =>
          c.usuario.toLowerCase() === userLimpio && c.password === passLimpia
      ) ||
      CUENTAS_INICIALES.find(
        (c) =>
          c.usuario.toLowerCase() === userLimpio && c.password === passLimpia
      );
    if (!encontrada || !encontrada.activo) {
      setErrorLogin("Credenciales inválidas o cuenta inactiva.");
      return;
    }
    const actualizada: CuentaStaff = {
      ...encontrada,
      ultimoAcceso: new Date().toLocaleString("es-PE"),
    };
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    setVistaPublica("panel");
    setTabGestion("custodias");
    sincronizarUrl("panel", tabMiCuenta, "custodias");
    setModalLoginOpen(false);
    setPasswordLogin("");
    await sincronizarCuentaEnDb(actualizada);
  };

  const cerrarSesionStaff = () => {
    setCuentaActiva(null);
    guardarSesionLocal(null);
    setModalPerfilOpen(false);
    irVista("inicio");
  };

  const abrirModalPerfil = () => {
    if (!cuentaActiva) return;
    setPerfilNombreDraft(cuentaActiva.nombre);
    setPerfilSedeDraft(cuentaActiva.sede);
    setPerfilAvatarDraft(cuentaActiva.avatarUrl || "");
    setNuevaClavePerfil("");
    setConfirmarClavePerfil("");
    setAvisoPerfil("");
    setErrorPerfil("");
    setModalPerfilOpen(true);
  };

  const manejarFotoPerfil = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPerfilAvatarDraft(await comprimirImagen(file, 320));
    } catch {
      setErrorPerfil("No se pudo cargar la foto.");
    }
  };

  const guardarCambiosPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cuentaActiva) return;
    let claveFinal = cuentaActiva.password;
    if (nuevaClavePerfil.trim() || confirmarClavePerfil.trim()) {
      if (nuevaClavePerfil.trim().length < 4) {
        setErrorPerfil("Mínimo 4 caracteres.");
        return;
      }
      if (nuevaClavePerfil.trim() !== confirmarClavePerfil.trim()) {
        setErrorPerfil("No coinciden.");
        return;
      }
      claveFinal = nuevaClavePerfil.trim();
    }
    const actualizada: CuentaStaff = {
      ...cuentaActiva,
      nombre: perfilNombreDraft.trim() || cuentaActiva.nombre,
      sede: perfilSedeDraft,
      avatarUrl: perfilAvatarDraft || undefined,
      password: claveFinal,
    };
    setCuentasStaff((prev) =>
      prev.map((c) => (c.id === actualizada.id ? actualizada : c))
    );
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    await sincronizarCuentaEnDb(actualizada);
    setAvisoPerfil("Perfil guardado.");
  };

  const crearCuentaDesdeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puedeVerAdmin || !nuevoUsuarioStaff.trim()) return;
    const nuevaCuenta: CuentaStaff = {
      id: `acc-${Date.now()}`,
      usuario: nuevoUsuarioStaff.trim(),
      nombre: nuevoNombreStaff.trim() || nuevoUsuarioStaff.trim(),
      password: nuevoPasswordStaff.trim() || "inti123",
      rol: nuevoRolStaff,
      sede: nuevaSedeStaff,
      activo: true,
    };
    setCuentasStaff((prev) => [...prev, nuevaCuenta]);
    setNuevoUsuarioStaff("");
    setNuevoNombreStaff("");
    await sincronizarCuentaEnDb(nuevaCuenta);
    setAvisoCuentaAdmin(`Cuenta ${nuevaCuenta.usuario} creada.`);
  };

  const cambiarClaveCuentaAdmin = async (id: string, nuevaClave: string) => {
    const obj = cuentasStaff.find((c) => c.id === id);
    if (!obj) return;
    const upd = { ...obj, password: nuevaClave };
    setCuentasStaff((prev) => prev.map((c) => (c.id === id ? upd : c)));
    await sincronizarCuentaEnDb(upd);
  };

  const alternarEstadoCuentaAdmin = async (id: string) => {
    const obj = cuentasStaff.find((c) => c.id === id);
    if (!obj) return;
    const upd = { ...obj, activo: !obj.activo };
    setCuentasStaff((prev) => prev.map((c) => (c.id === id ? upd : c)));
    await sincronizarCuentaEnDb(upd);
  };

  const publicarTorneoRedes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puedeVerStaff || !cuentaActiva || !torneoTituloInput.trim()) return;
    const payload = {
      titulo: torneoTituloInput.trim(),
      fecha_evento: torneoFechaInput.trim() || "Próximamente",
      sede: torneoSedeInput,
      juego: torneoJuegoInput.trim() || "TCG",
      descripcion: torneoDescInput.trim() || "Inscripciones en tienda.",
      tiktok_url: torneoTiktokInput.trim() || null,
      facebook_embed: torneoFacebookInput.trim() || null,
      publicado_por: cuentaActiva.usuario,
    };
    const { data, error } = await supabase
      .from("noticias_torneos")
      .insert([payload])
      .select()
      .single();
    if (!error && data) {
      setTorneosNoticias((prev) => [
        {
          id: Number(data.id),
          titulo: String(data.titulo),
          fechaEvento: String(data.fecha_evento),
          sede: (data.sede as "Miraflores" | "Lince" | "Ambas") || "Miraflores",
          juego: String(data.juego),
          descripcion: String(data.descripcion),
          tiktokUrl: data.tiktok_url ? String(data.tiktok_url) : undefined,
          facebookEmbed: data.facebook_embed
            ? String(data.facebook_embed)
            : undefined,
        },
        ...prev,
      ]);
      setAvisoTorneoAdmin("Publicado.");
    }
    setTorneoTituloInput("");
    setTorneoFechaInput("");
    setTorneoDescInput("");
    setTorneoTiktokInput("");
    setTorneoFacebookInput("");
  };

  const eliminarTorneoRedes = async (id: number) => {
    if (id > 0) await supabase.from("noticias_torneos").delete().eq("id", id);
    setTorneosNoticias((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    setAhoraMs(Date.now());
    const aplicarParametrosUrl = () => {
      if (typeof window === "undefined") return;
      setOrigenAppUrl(window.location.origin);
      const sesionStaffActiva = leerSesionStaffStorage();
      if (sesionStaffActiva) setCuentaActiva(sesionStaffActiva);
      const params = new URLSearchParams(window.location.search);
      const pedidoParam = params.get("pedido");
      const vistaParam = params.get("vista") as VistaPublica | null;
      const tabParam = params.get("tab") as TabMiCuenta | null;
      const panelTabParam = params.get("panelTab") as TabGestion | null;
      const custodiaTabParam = params.get("custodiaTab") as
        | "consultar"
        | "preregistro"
        | "historial"
        | null;
      if (tabParam && TABS_CUENTA_VALIDOS.includes(tabParam))
        setTabMiCuenta(tabParam);
      if (panelTabParam && TABS_GESTION_VALIDOS.includes(panelTabParam))
        setTabGestion(panelTabParam);
      if (
        custodiaTabParam &&
        ["consultar", "preregistro", "historial"].includes(custodiaTabParam)
      ) {
        setTabModuloPublico(custodiaTabParam);
      }
      if (pedidoParam) {
        setCodigoConsulta(pedidoParam.toUpperCase());
        setVistaPublica("custodia_stock");
        setTabModuloPublico("consultar");
      } else if (vistaParam && VISTAS_VALIDAS.includes(vistaParam)) {
        if (vistaParam === "panel" && !sesionStaffActiva)
          setVistaPublica("inicio");
        else setVistaPublica(vistaParam);
      }
    };
    aplicarParametrosUrl();
    window.addEventListener("popstate", aplicarParametrosUrl);

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUsuarioCliente(data.user);
        setModoAccesoCliente(
          data.user.app_metadata?.provider === "google" ? "google" : "correo"
        );
        sincronizarMetadataCliente(data.user);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const u = session?.user ?? null;
        setUsuarioCliente(u);
        if (u) {
          setModoAccesoCliente(
            u.app_metadata?.provider === "google" ? "google" : "correo"
          );
          sincronizarMetadataCliente(u);
        }
      }
    );

    const cargarDatos = async () => {
      setCargandoDb(true);
      const { data: cuentasDb } = await supabase
        .from("cuentas_staff")
        .select("*");
      if (cuentasDb && cuentasDb.length > 0) {
        const mapeadas: CuentaStaff[] = cuentasDb.map((row) => ({
          id: String(row.id),
          usuario: String(row.usuario).trim(),
          nombre: String(row.nombre).trim(),
          password: String(row.password).trim(),
          rol: row.rol === "admin" ? "admin" : "trabajador",
          sede: row.sede === "Lince" ? "Lince" : "Miraflores",
          avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
          activo: row.activo !== false,
        }));
        const ids = new Set(mapeadas.map((c) => c.usuario.toLowerCase()));
        setCuentasStaff([
          ...mapeadas,
          ...CUENTAS_INICIALES.filter(
            (c) => !ids.has(c.usuario.toLowerCase())
          ),
        ]);
      }

      const { data: cartasDb } = await supabase
        .from("cartas")
        .select("*")
        .order("id", { ascending: true });
      const listaCartas: Carta[] =
        cartasDb && cartasDb.length > 0
          ? cartasDb.map((c) => ({
              id: Number(c.id),
              nombre: String(c.nombre),
              juego: c.juego === "Pokémon" ? "Pokémon" : "Magic",
              categoria: (CATEGORIAS_CATALOGO.includes(
                c.categoria as CategoriaCatalogo
              )
                ? c.categoria
                : "Carta suelta") as CategoriaCatalogo,
              expansion: String(c.expansion || ""),
              rareza: String(c.rareza || "Rare"),
              idioma: String(c.idioma || "Inglés"),
              condicion: (c.condicion as CondicionCarta) || "Como Nuevo",
              precio: Number(c.precio),
              miraflores: Number(c.miraflores),
              lince: Number(c.lince),
              imagen: String(c.imagen || "TCG"),
            }))
          : CARTAS_POPULARES_DEMO;

      setCartas(listaCartas);
      const mapa: Record<number, Carta> = {};
      for (const c of listaCartas) mapa[c.id] = { ...c };
      setBorradoresCartas(mapa);

      const { data: custodiasDb, error: errCust } = await supabase
        .from("custodias")
        .select("*")
        .order("id", { ascending: false });
      if (errCust) setErrorDb(errCust.message);
      if (custodiasDb) {
        const mapeadas = custodiasDb.map(mapearCustodiaDesdeDb);
        setEncomiendas(mapeadas);
        if (mapeadas.length > 0) {
          setCustodiaSeleccionadaId(mapeadas[0].id);
          setEstadoDraftDetalle(mapeadas[0].estado);
          if (!window.location.search.includes("pedido="))
            setCodigoConsulta(mapeadas[0].codigo);
        }
      }
      setCargandoDb(false);
    };
    cargarDatos();

    return () => {
      authListener?.subscription.unsubscribe();
      window.removeEventListener("popstate", aplicarParametrosUrl);
    };
  }, []);

  const cartasFiltradas = cartas.filter((c) => {
    const coincideJuego = juegoFiltro === "todos" || c.juego === juegoFiltro;
    const coincideCat =
      categoriaFiltro === "todas" || c.categoria === categoriaFiltro;
    const coincideSede =
      sedeFiltroPublico === "todas" ||
      (sedeFiltroPublico === "Miraflores" && c.miraflores > 0) ||
      (sedeFiltroPublico === "Lince" && c.lince > 0);
    const coincideTexto =
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.expansion.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.categoria.toLowerCase().includes(busqueda.toLowerCase());
    return coincideJuego && coincideCat && coincideSede && coincideTexto;
  });

  const manejarSeleccionFoto = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setFotoBase64Input(await comprimirImagen(file));
      setNombreFotoInput(file.name);
    } catch {
      setErrorCustodia("No se pudo procesar la foto.");
    }
  };

  const generarCodigoPreRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compradorInput.trim()) {
      setErrorCustodia("Completa el nombre de quien recoge.");
      return;
    }
    setGuardandoCustodia(true);
    const { data: ultimoRow } = await supabase
      .from("custodias")
      .select("codigo")
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    const numDb = ultimoRow?.codigo
      ? Number(String(ultimoRow.codigo).replace("CUST-", ""))
      : 2000;
    const maxLocal = encomiendas.reduce((acc, item) => {
      const num = Number(item.codigo.replace("CUST-", ""));
      return !isNaN(num) && num > acc ? num : acc;
    }, 2000);
    const codigoCustodia = `CUST-${
      Math.max(!isNaN(numDb) ? numDb : 2000, maxLocal) + 1
    }`;
    const marcaTiempo = Date.now();
    setAhoraMs(marcaTiempo);
    const payload = {
      codigo: codigoCustodia,
      fecha_registro: new Date(marcaTiempo).toISOString(),
      vendedor: cuentaActiva
        ? cuentaActiva.nombre
        : clienteNombrePerfil.trim() || usuarioCliente?.email || "Tienda",
      contacto_vendedor: clienteWhatsappPerfil.trim() || "No requerido",
      comprador: compradorInput.trim(),
      contacto_comprador:
        normalizarWhatsapp9(contactoCompradorInput) ||
        contactoCompradorInput.trim() ||
        "No indicado",
      detalle_carta: "Carta / Producto en custodia",
      condicion: "Como Nuevo",
      comision_servicio: 0,
      comision_pagada: false,
      monto_cobro: 0,
      origen: origenCustodia,
      destino: destinoCustodia,
      estado: "Pre-registrado",
      foto_url: null,
      gestionado_por: cuentaActiva
        ? cuentaActiva.usuario
        : usuarioCliente?.email || "Invitado",
      cliente_user_id:
        !cuentaActiva && usuarioCliente ? usuarioCliente.id : null,
      cliente_email:
        !cuentaActiva && usuarioCliente ? usuarioCliente.email || null : null,
    };
    const { data, error } = await supabase
      .from("custodias")
      .insert([payload])
      .select()
      .single();
    setGuardandoCustodia(false);
    if (error || !data) {
      setErrorCustodia(error?.message || "Error al generar código.");
      return;
    }
    const creada = mapearCustodiaDesdeDb(data);
    setEncomiendas((prev) => [creada, ...prev]);
    setIdCustodiaPaso1(creada.id);
    setCodigoGeneradoPaso1(creada.codigo);
  };

  const completarFotoPreRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idCustodiaPaso1 || !fotoBase64Input) return;
    setGuardandoCustodia(true);
    const { data, error } = await supabase
      .from("custodias")
      .update({ foto_url: fotoBase64Input })
      .eq("id", idCustodiaPaso1)
      .select()
      .single();
    setGuardandoCustodia(false);
    if (error || !data) return;
    const actualizada = mapearCustodiaDesdeDb(data);
    setEncomiendas((prev) =>
      prev.map((i) => (i.id === actualizada.id ? actualizada : i))
    );
    setUltimoCodigoCustodia(codigoGeneradoPaso1);
    setCodigoConsulta(codigoGeneradoPaso1);
    setTabModuloPublico("consultar");
    setModalNuevaCustodiaStaff(false);
    setIdCustodiaPaso1(null);
    setCodigoGeneradoPaso1("");
    setCompradorInput("");
    setContactoCompradorInput("");
    setFotoBase64Input("");
    setNombreFotoInput("");
    mostrarToast(`Ticket ${actualizada.codigo} listo`);
  };

  const solicitarAlternarComisionPagada = (id: number) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    const actual = encomiendas.find((e) => e.id === id);
    if (!actual) return;
    const nuevoValor = !actual.comisionPagada;
    pedirConfirmacion(
      `Cambiar comisión de ${actual.codigo} a ${
        nuevoValor ? "PAGADA" : "PENDIENTE"
      }`,
      async () => {
        await supabase
          .from("custodias")
          .update({
            comision_pagada: nuevoValor,
            gestionado_por: cuentaActiva.usuario,
          })
          .eq("id", id);
        setEncomiendas((prev) =>
          prev.map((e) =>
            e.id === id ? { ...e, comisionPagada: nuevoValor } : e
          )
        );
      }
    );
  };

  const solicitarActualizarEstadoCustodia = (
    id: number,
    nuevoEstado: EstadoCustodia,
    comisionInterna?: number
  ) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo) return;
    const comisionFinal =
      typeof comisionInterna === "number"
        ? Math.max(0, comisionInterna)
        : objetivo.comisionServicio;
    pedirConfirmacion(
      `Cambiar ${objetivo.codigo} a "${nuevoEstado}"${
        nuevoEstado === "Entregado"
          ? ` (Comisión interna S/. ${comisionFinal.toFixed(2)})`
          : ""
      }`,
      async () => {
        const updatePayload: Record<string, unknown> = {
          estado: nuevoEstado,
          gestionado_por: cuentaActiva.usuario,
        };
        if (nuevoEstado === "Entregado") {
          updatePayload.comision_servicio = comisionFinal;
          updatePayload.comision_pagada = true;
        }
        await supabase.from("custodias").update(updatePayload).eq("id", id);
        setEncomiendas((prev) =>
          prev.map((e) =>
            e.id === id
              ? {
                  ...e,
                  estado: nuevoEstado,
                  gestionadoPor: cuentaActiva.usuario,
                  ...(nuevoEstado === "Entregado"
                    ? { comisionServicio: comisionFinal, comisionPagada: true }
                    : {}),
                }
              : e
          )
        );
        setModalDetalleCustodiaId(null);
        mostrarToast(`Estado: ${nuevoEstado}`);
      }
    );
  };

  const toggleSeleccionCustodia = (id: number) =>
    setIdsSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const cambiarEstadoMasivo = (nuevoEstado: EstadoCustodia) => {
    if (!puedeVerStaff || !cuentaActiva || idsSeleccionados.length === 0) return;
    const objetivos = [...idsSeleccionados];
    pedirConfirmacion(
      `Cambiar ${objetivos.length} paquete(s) a "${nuevoEstado}"`,
      async () => {
        await supabase
          .from("custodias")
          .update({
            estado: nuevoEstado,
            gestionado_por: cuentaActiva.usuario,
            ...(nuevoEstado === "Entregado" ? { comision_pagada: true } : {}),
          })
          .in("id", objetivos);
        setEncomiendas((prev) =>
          prev.map((e) =>
            objetivos.includes(e.id)
              ? {
                  ...e,
                  estado: nuevoEstado,
                  gestionadoPor: cuentaActiva.usuario,
                }
              : e
          )
        );
        setIdsSeleccionados([]);
        mostrarToast(`${objetivos.length} actualizados`);
      }
    );
  };

  const solicitarEliminarCustodiaAdmin = (id: number) => {
    if (!puedeVerAdmin) return;
    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo) return;
    pedirConfirmacion(`Anular ${objetivo.codigo}`, async () => {
      await supabase.from("custodias").delete().eq("id", id);
      setEncomiendas((prev) => prev.filter((e) => e.id !== id));
    });
  };

  const editarBorradorCarta = (
    id: number,
    campo: "precio" | "miraflores" | "lince" | "condicion" | "categoria",
    valor: number | CondicionCarta | CategoriaCatalogo
  ) => {
    const valorFinal =
      campo === "condicion" || campo === "categoria"
        ? valor
        : Math.max(0, Number(valor) || 0);
    setBorradoresCartas((prev) => {
      const base = prev[id] || cartas.find((c) => c.id === id);
      if (!base) return prev;
      return { ...prev, [id]: { ...base, [campo]: valorFinal } };
    });
  };

  const solicitarGuardarFilaCartaAdmin = (id: number) => {
    if (!puedeVerAdmin || id < 0) return;
    const borrador = borradoresCartas[id];
    if (!borrador) return;
    pedirConfirmacion(`Guardar cambios en "${borrador.nombre}"`, async () => {
      await supabase
        .from("cartas")
        .update({
          precio: borrador.precio,
          miraflores: borrador.miraflores,
          lince: borrador.lince,
          condicion: borrador.condicion,
          categoria: borrador.categoria,
        })
        .eq("id", id);
      setCartas((prev) => prev.map((c) => (c.id === id ? { ...borrador } : c)));
      mostrarToast("Actualizado");
    });
  };

  const agregarCartaAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!puedeVerAdmin || !nuevaNombre.trim()) return;
    const payload = {
      nombre: nuevaNombre.trim(),
      juego: nuevaJuego,
      categoria: nuevaCategoria,
      expansion: nuevaExpansion.trim() || nuevaCategoria,
      rareza: nuevaCategoria === "Carta suelta" ? "Rare" : nuevaCategoria,
      idioma: "Inglés",
      condicion: nuevaCondicion,
      precio: Math.max(0, Number(nuevaPrecio) || 0),
      miraflores: Math.max(0, Number(nuevaMiraflores) || 0),
      lince: Math.max(0, Number(nuevaLince) || 0),
      imagen: nuevaCategoria === "Carta suelta" ? "TCG" : "PROD",
    };
    pedirConfirmacion(`Agregar "${payload.nombre}"`, async () => {
      const { data, error } = await supabase
        .from("cartas")
        .insert([payload])
        .select()
        .single();
      if (!error && data) {
        const nueva: Carta = {
          id: Number(data.id),
          nombre: String(data.nombre),
          juego: data.juego === "Pokémon" ? "Pokémon" : "Magic",
          categoria: (data.categoria as CategoriaCatalogo) || "Carta suelta",
          expansion: String(data.expansion || ""),
          rareza: String(data.rareza || ""),
          idioma: String(data.idioma || "Inglés"),
          condicion: (data.condicion as CondicionCarta) || "Como Nuevo",
          precio: Number(data.precio),
          miraflores: Number(data.miraflores),
          lince: Number(data.lince),
          imagen: String(data.imagen || "TCG"),
        };
        setCartas((prev) => [...prev, nueva]);
        setBorradoresCartas((prev) => ({ ...prev, [nueva.id]: nueva }));
        setNuevaNombre("");
        setNuevaExpansion("");
        mostrarToast("Producto añadido");
      }
    });
  };

  const valorTotalInventario = cartas.reduce(
    (acc, c) => acc + c.precio * (c.miraflores + c.lince),
    0
  );
  const comisionesTotalesPagadas = encomiendas
    .filter((e) => e.comisionPagada)
    .reduce((acc, e) => acc + e.comisionServicio, 0);
  const trasladosPendientes = encomiendas.filter(
    (e) => e.estado === "Recepcionado en origen" || e.estado === "En tránsito"
  );
  const haceSieteDias = ahoraMs > 0 ? ahoraMs - 7 * 24 * 60 * 60 * 1000 : 0;
  const custodiasSemana =
    ahoraMs > 0
      ? encomiendas.filter(
          (e) => new Date(e.fechaRegistro).getTime() >= haceSieteDias
        )
      : encomiendas;

  const whatsappClienteCanonico = normalizarWhatsapp9(clienteWhatsappPerfil);
  const historialCliente = usuarioCliente
    ? encomiendas.filter((e) => {
        const matchUser =
          Boolean(e.clienteUserId) && e.clienteUserId === usuarioCliente.id;
        const matchEmail =
          Boolean(usuarioCliente.email) &&
          Boolean(e.clienteEmail) &&
          e.clienteEmail?.toLowerCase() === usuarioCliente.email?.toLowerCase();
        const matchTel =
          whatsappClienteCanonico.length >= 9 &&
          normalizarWhatsapp9(e.contactoComprador) === whatsappClienteCanonico;
        return matchUser || matchEmail || matchTel;
      })
    : [];

  const encomiendasFiltradas = encomiendas.filter((enc) => {
    const texto = busquedaCustodia.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      enc.codigo.toLowerCase().includes(texto) ||
      enc.comprador.toLowerCase().includes(texto);
    const coincideSede =
      filtroSedeGestion === "todas" ||
      enc.origen === filtroSedeGestion ||
      enc.destino === filtroSedeGestion;
    const coincideEstado =
      filtroEstadoCustodia === "todos" ||
      (filtroEstadoCustodia === "activas" && enc.estado !== "Entregado") ||
      (filtroEstadoCustodia === "entregadas" && enc.estado === "Entregado");
    return coincideTexto && coincideSede && coincideEstado;
  });

  const listaCustodiasPanel =
    tabGestion === "traslados" ? trasladosPendientes : encomiendasFiltradas;
  const custodiaSeleccionada =
    encomiendas.find((e) => e.id === custodiaSeleccionadaId) ||
    listaCustodiasPanel[0] ||
    null;
  const custodiaModalRapido = modalDetalleCustodiaId
    ? encomiendas.find((e) => e.id === modalDetalleCustodiaId) || null
    : null;

  const badgeEstadoTabla = (estado: EstadoCustodia) => {
    if (estado === "Recepcionado en origen" || estado === "En tránsito")
      return "bg-[#152d22] text-[#4ade80] border-[#22543d]";
    if (estado === "Listo para recoger")
      return "bg-[#2e2412] text-[#fbbf24] border-[#6b4f18]";
    if (estado === "Entregado")
      return "bg-[#1f2229] text-[#9ca3af] border-[#323642]";
    return "bg-[#262116] text-[#e5b54f] border-[#5c471b]";
  };

  const enPanelInterno =
    puedeVerStaff && cuentaActiva && vistaPublica === "panel";
  const videoDestacadoHero =
    torneosNoticias.find((t) => Boolean(t.tiktokUrl)) || torneosNoticias[0];
  const facebookEmbedParaInicio =
    torneosNoticias.find((t) => Boolean(t.facebookEmbed))?.facebookEmbed ||
    FACEBOOK_POST_DESTACADO_SRC;
  const torneosFiltradosArena = torneosNoticias.filter((t) =>
    filtroJuegoArena === "todos"
      ? true
      : t.juego.toLowerCase().includes(filtroJuegoArena.toLowerCase())
  );

  const renderAccesoClienteBox = (bgInputClass: string) => {
    if (usuarioCliente) {
      return (
        <div
          className={`${bgInputClass} border border-[#2a2e38] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}
        >
          <div>
            <span className="text-[11px] font-bold uppercase text-[#4ade80] block">
              Sesión activa
            </span>
            <p className="text-white font-semibold">{usuarioCliente.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => abrirMiCuenta("resumen")}
              className="px-3 py-1.5 rounded-md bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold"
            >
              Ir a Mi Cuenta
            </button>
            <button
              type="button"
              onClick={cerrarSesionCliente}
              className="px-3 py-1.5 rounded-md bg-[#1a1c22] border border-[#2e323c] text-[#9ca3af] hover:text-white"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      );
    }
    return (
      <div
        className={`${bgInputClass} border border-[#2a2e38] rounded-lg p-5 space-y-4 text-xs`}
      >
        <button
          type="button"
          disabled={cargandoAuthCliente}
          onClick={iniciarSesionGoogleCliente}
          className="w-full py-2.5 px-4 rounded-md bg-white text-[#121316] font-bold"
        >
          Continuar con Google
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setModoAccesoCliente("correo");
              setModoAuthCorreo("login");
            }}
            className="py-2 rounded-md bg-[#121316] border border-[#2e323c] text-white font-bold"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setModoAccesoCliente("correo");
              setModoAuthCorreo("registro");
            }}
            className="py-2 rounded-md bg-[#252219] border border-[#d4a23c] text-[#e5b54f] font-bold"
          >
            Crear cuenta
          </button>
        </div>
        {modoAccesoCliente === "correo" && (
          <form onSubmit={enviarAuthCorreoCliente} className="space-y-2.5">
            <input
              type="email"
              placeholder="Correo"
              value={correoClienteInput}
              onChange={(e) => setCorreoClienteInput(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2e323c] rounded-md px-3 py-2 text-white"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={claveClienteInput}
              onChange={(e) => setClaveClienteInput(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2e323c] rounded-md px-3 py-2 text-white"
            />
            {modoAuthCorreo === "registro" && (
              <input
                type="tel"
                required
                placeholder="WhatsApp (9 dígitos)"
                value={whatsappRegistroInput}
                onChange={(e) => setWhatsappRegistroInput(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded-md px-3 py-2 text-white"
              />
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold"
            >
              {modoAuthCorreo === "login" ? "Entrar" : "Registrar"}
            </button>
          </form>
        )}
        {errorAuthCliente && <p className="text-red-400">{errorAuthCliente}</p>}
        {avisoAuthCliente && (
          <p className="text-[#4ade80]">{avisoAuthCliente}</p>
        )}
      </div>
    );
  };

  const renderFormularioCustodiaDosPasos = (
    bgInputClass: string,
    enModal = false
  ) => {
    if (!codigoGeneradoPaso1) {
      return (
        <div className="space-y-3 pt-2 border-t border-[#26251e]">
          {!enModal && !cuentaActiva && renderAccesoClienteBox(bgInputClass)}
          <form
            onSubmit={generarCodigoPreRegistro}
            className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
          >
            <input
              type="text"
              placeholder="Nombre de quien recoge"
              value={compradorInput}
              onChange={(e) => setCompradorInput(e.target.value)}
              className={`${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
            />
            <input
              type="tel"
              placeholder="WhatsApp de quien recoge (9 dígitos)"
              value={contactoCompradorInput}
              onChange={(e) => setContactoCompradorInput(e.target.value)}
              className={`${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
            />
            <select
              value={origenCustodia}
              onChange={(e) =>
                setOrigenCustodia(e.target.value as "Miraflores" | "Lince")
              }
              className={`${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
            >
              <option value="Miraflores">Origen: Miraflores</option>
              <option value="Lince">Origen: Lince</option>
            </select>
            <select
              value={destinoCustodia}
              onChange={(e) =>
                setDestinoCustodia(e.target.value as "Miraflores" | "Lince")
              }
              className={`${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
            >
              <option value="Miraflores">Destino: Miraflores</option>
              <option value="Lince">Destino: Lince</option>
            </select>
            {errorCustodia && (
              <p className="md:col-span-2 text-red-400">{errorCustodia}</p>
            )}
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={guardandoCustodia}
                className="px-5 py-2.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold"
              >
                {guardandoCustodia ? "Generando..." : "Paso 1: Obtener Código"}
              </button>
            </div>
          </form>
        </div>
      );
    }
    return (
      <form
        onSubmit={completarFotoPreRegistro}
        className="space-y-4 pt-3 text-xs"
      >
        <div className="bg-[#161410] border border-[#d4a23c]/70 rounded-lg p-4 text-center">
          <span className="text-2xl font-mono font-black text-white">
            {codigoGeneradoPaso1}
          </span>
          <p className="text-[#d1d5db] mt-1">
            Adjunta la foto del paquete con el código visible.
          </p>
        </div>
        <input
          type="file"
          accept="image/*"
          required
          onChange={manejarSeleccionFoto}
          className="text-xs text-[#e5b54f]"
        />
        <button
          type="submit"
          disabled={guardandoCustodia}
          className="px-5 py-2.5 rounded-md bg-[#1f7a4c] text-white font-bold"
        >
          Finalizar Ticket QR
        </button>
      </form>
    );
  };

  const renderTarjetaCatalogo = (c: Carta) => (
    <div
      key={c.id}
      className="bg-[#0e1014] border border-[#23262f] hover:border-[#d4a23c]/60 rounded-md p-3 flex flex-col justify-between gap-3 transition"
    >
      <div
        onClick={() => setCartaDetalleModal(c)}
        className="flex items-center gap-3 cursor-pointer"
      >
        <ImagenCartaOficial carta={c} compacta />
        <div className="min-w-0 flex-1 space-y-0.5 tabular-nums">
          <span className="text-[10px] font-bold uppercase text-[#d4a23c] block truncate">
            {c.categoria} • {c.condicion}
          </span>
          <h3 className="text-sm font-bold text-white truncate">{c.nombre}</h3>
          <p className="text-[11px] text-[#9ca3af] truncate">{c.expansion}</p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-extrabold text-[#e5b54f]">
              S/. {c.precio.toFixed(2)}
            </span>
            <span className="text-[10px] text-[#9ca3af]">
              M:{c.miraflores} / L:{c.lince}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[#1e222b]">
        <button
          type="button"
          onClick={() => agregarAlCarrito(c, 1)}
          className="flex-1 py-1.5 px-3 rounded bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold text-[11px] transition"
        >
          + Agregar al carrito
        </button>
        <button
          type="button"
          onClick={() => setCartaDetalleModal(c)}
          className="py-1.5 px-2.5 rounded bg-[#15171d] border border-[#2a2e38] text-[#d1d5db] text-[11px]"
        >
          Ver
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#e8eef5] font-sans flex flex-col pb-16 md:pb-0">
      {enPanelInterno && cuentaActiva ? (
        <>
          <header className="bg-[#14161b] border-b border-[#262932] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-5 flex-wrap">
                <EmblemaIntiTech compact />
                <button
                  type="button"
                  onClick={() => irVista("inicio")}
                  className="text-xs text-[#a3aab8] hover:text-[#e5b54f]"
                >
                  Web Pública
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("inventario")}
                  className={`text-xs ${
                    tabGestion === "inventario"
                      ? "text-[#e5b54f] font-bold"
                      : "text-[#a3aab8]"
                  }`}
                >
                  Inventario
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("custodias")}
                  className={`text-xs ${
                    tabGestion === "custodias"
                      ? "text-[#e5b54f] font-bold"
                      : "text-[#a3aab8]"
                  }`}
                >
                  Custodias
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-white">
                  {cuentaActiva.usuario}
                </span>
                <button
                  type="button"
                  onClick={abrirModalPerfil}
                  className="text-[#e5b54f] hover:underline"
                >
                  Perfil
                </button>
                <button
                  type="button"
                  onClick={cerrarSesionStaff}
                  className="text-[#9ca3af] hover:text-white"
                >
                  Salir
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-5">
            {errorDb && (
              <div className="p-3 rounded bg-red-950/70 text-red-200 text-xs">
                {errorDb}
              </div>
            )}
            <div className="flex items-center gap-1.5 flex-wrap border-b border-[#23262f] pb-3">
              {(
                [
                  { id: "inventario", label: "Inventario / Productos" },
                  { id: "custodias", label: "Custodias QR" },
                  {
                    id: "traslados",
                    label: `Traslados (${trasladosPendientes.length})`,
                  },
                  {
                    id: "torneos_admin",
                    label: `Torneos (${torneosNoticias.length})`,
                  },
                  { id: "reportes", label: "Reportes" },
                  ...(puedeVerAdmin
                    ? [
                        {
                          id: "cuentas" as TabGestion,
                          label: `Cuentas (${cuentasStaff.length})`,
                        },
                      ]
                    : []),
                ] as { id: TabGestion; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTabGestion(t.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                    tabGestion === t.id
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {cargandoDb ? (
              <div className="py-12 text-center text-xs text-[#9ca3af]">
                Cargando...
              </div>
            ) : (
              <>
                {(tabGestion === "custodias" || tabGestion === "traslados") && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-8 bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <h2 className="text-sm font-bold text-white">
                          Custodias
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            setCodigoGeneradoPaso1("");
                            setModalNuevaCustodiaStaff(true);
                          }}
                          className="px-3.5 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs"
                        >
                          + Nueva Custodia
                        </button>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {(["todas", "Miraflores", "Lince"] as const).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setFiltroSedeGestion(s)}
                            className={`px-3 py-1 rounded text-xs border ${
                              filtroSedeGestion === s
                                ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                                : "bg-[#0e1014] border-[#2a2e38] text-[#9ca3af]"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                        <input
                          type="text"
                          placeholder="Buscar..."
                          value={busquedaCustodia}
                          onChange={(e) => setBusquedaCustodia(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-1 text-xs text-white"
                        />
                        <select
                          value={filtroEstadoCustodia}
                          onChange={(e) =>
                            setFiltroEstadoCustodia(e.target.value)
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-xs text-white"
                        >
                          <option value="todos">Todos</option>
                          <option value="activas">Activas</option>
                          <option value="entregadas">Entregadas</option>
                        </select>
                      </div>

                      {idsSeleccionados.length > 0 && (
                        <div className="flex items-center justify-between flex-wrap gap-2 bg-[#252219] border border-[#d4a23c]/50 rounded-md px-3.5 py-2 text-xs">
                          <span className="font-bold text-[#e5b54f]">
                            {idsSeleccionados.length} seleccionado(s)
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => cambiarEstadoMasivo("En tránsito")}
                              className="px-3 py-1 rounded bg-[#152d22] text-[#4ade80] font-bold"
                            >
                              En tránsito
                            </button>
                            <button
                              type="button"
                              onClick={() => cambiarEstadoMasivo("Entregado")}
                              className="px-3 py-1 rounded bg-[#1f7a4c] text-white font-bold"
                            >
                              Entregado
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="overflow-x-auto border border-[#23262f] rounded-md">
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="bg-[#0e1014] text-[#9ca3af]">
                            <tr>
                              <th className="p-2.5 w-8">
                                <input
                                  type="checkbox"
                                  checked={
                                    listaCustodiasPanel.length > 0 &&
                                    listaCustodiasPanel.every((e) =>
                                      idsSeleccionados.includes(e.id)
                                    )
                                  }
                                  onChange={() => {
                                    const allSelected =
                                      listaCustodiasPanel.every((e) =>
                                        idsSeleccionados.includes(e.id)
                                      );
                                    if (allSelected) setIdsSeleccionados([]);
                                    else
                                      setIdsSeleccionados(
                                        listaCustodiasPanel.map((e) => e.id)
                                      );
                                  }}
                                />
                              </th>
                              <th className="p-2.5">Ticket</th>
                              <th className="p-2.5">Cliente</th>
                              <th className="p-2.5">Ruta</th>
                              <th className="p-2.5">Foto</th>
                              <th className="p-2.5">Estado</th>
                              {puedeVerAdmin && <th className="p-2.5">Acción</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1f222a]">
                            {listaCustodiasPanel.map((enc) => (
                              <tr
                                key={enc.id}
                                onClick={() => {
                                  setCustodiaSeleccionadaId(enc.id);
                                  setEstadoDraftDetalle(enc.estado);
                                  setComisionModalInput(
                                    enc.comisionServicio || 5
                                  );
                                }}
                                className="cursor-pointer hover:bg-[#1a1d24]"
                              >
                                <td
                                  className="p-2.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    checked={idsSeleccionados.includes(enc.id)}
                                    onChange={() =>
                                      toggleSeleccionCustodia(enc.id)
                                    }
                                  />
                                </td>
                                <td
                                  className="p-2.5 font-mono font-bold text-[#e5b54f] underline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setModalDetalleCustodiaId(enc.id);
                                    setEstadoDraftDetalle(enc.estado);
                                    setComisionModalInput(
                                      enc.comisionServicio || 5
                                    );
                                  }}
                                >
                                  #{enc.codigo}
                                </td>
                                <td className="p-2.5">{enc.comprador}</td>
                                <td className="p-2.5">
                                  {enc.origen} → {enc.destino}
                                </td>
                                <td
                                  className="p-2.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {enc.fotoUrl ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFotoModalUrl(enc.fotoUrl || null)
                                      }
                                    >
                                      <img
                                        src={enc.fotoUrl}
                                        alt={enc.codigo}
                                        className="w-9 h-10 object-cover rounded"
                                      />
                                    </button>
                                  ) : (
                                    "—"
                                  )}
                                </td>
                                <td className="p-2.5">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeEstadoTabla(
                                      enc.estado
                                    )}`}
                                  >
                                    {enc.estado}
                                  </span>
                                </td>
                                {puedeVerAdmin && (
                                  <td
                                    className="p-2.5"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        solicitarEliminarCustodiaAdmin(enc.id)
                                      }
                                      className="text-red-400 text-[11px]"
                                    >
                                      Anular
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <aside className="xl:col-span-4 bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                      {custodiaSeleccionada ? (
                        <>
                          <div className="flex justify-between items-center">
                            <h3 className="text-xs font-bold uppercase text-white">
                              Detalle
                            </h3>
                            <span className="font-mono text-xs text-[#e5b54f]">
                              #{custodiaSeleccionada.codigo}
                            </span>
                          </div>
                          <div className="bg-white p-2 rounded w-fit mx-auto">
                            <QRCodeSVG
                              value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                custodiaSeleccionada.codigo
                              )}`}
                              size={136}
                            />
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-[#9ca3af]">
                              Comisión: S/.{" "}
                              {custodiaSeleccionada.comisionServicio.toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                solicitarAlternarComisionPagada(
                                  custodiaSeleccionada.id
                                )
                              }
                              className="text-[#e5b54f] underline"
                            >
                              {custodiaSeleccionada.comisionPagada
                                ? "Pagada"
                                : "Pendiente"}
                            </button>
                          </div>
                          <select
                            value={estadoDraftDetalle}
                            onChange={(e) =>
                              setEstadoDraftDetalle(
                                e.target.value as EstadoCustodia
                              )
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs text-white"
                          >
                            {ESTADOS_CUSTODIA.map((est) => (
                              <option key={est} value={est}>
                                {est}
                              </option>
                            ))}
                          </select>
                          {estadoDraftDetalle === "Entregado" && (
                            <input
                              type="number"
                              min={0}
                              step="0.5"
                              value={comisionModalInput}
                              onChange={(e) =>
                                setComisionModalInput(Number(e.target.value))
                              }
                              className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded px-3 py-2 text-xs text-white"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              solicitarActualizarEstadoCustodia(
                                custodiaSeleccionada.id,
                                estadoDraftDetalle,
                                comisionModalInput
                              )
                            }
                            className="w-full py-2 rounded bg-[#1f7a4c] text-white font-bold text-xs"
                          >
                            Guardar Estado
                          </button>
                        </>
                      ) : (
                        <p className="text-xs text-[#9ca3af]">
                          Sin selección.
                        </p>
                      )}
                    </aside>
                  </div>
                )}

                {tabGestion === "inventario" && (
                  <div className="space-y-5">
                    {puedeVerAdmin && (
                      <form
                        onSubmit={agregarCartaAdmin}
                        className="bg-[#14161b] border border-[#262932] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs"
                      >
                        <input
                          type="text"
                          placeholder="Nombre carta o producto"
                          value={nuevaNombre}
                          onChange={(e) => setNuevaNombre(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                        />
                        <select
                          value={nuevaCategoria}
                          onChange={(e) =>
                            setNuevaCategoria(
                              e.target.value as CategoriaCatalogo
                            )
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                        >
                          {CATEGORIAS_CATALOGO.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <select
                          value={nuevaJuego}
                          onChange={(e) =>
                            setNuevaJuego(e.target.value as "Pokémon" | "Magic")
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                        >
                          <option value="Magic">Magic</option>
                          <option value="Pokémon">Pokémon</option>
                        </select>
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={nuevaPrecio}
                          onChange={(e) =>
                            setNuevaPrecio(Number(e.target.value))
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                        />
                        <button
                          type="submit"
                          className="bg-[#d4a23c] text-[#121316] font-bold rounded px-4 py-2"
                        >
                          + Añadir
                        </button>
                      </form>
                    )}

                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5 overflow-x-auto">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="bg-[#0e1014] text-[#9ca3af]">
                          <tr>
                            <th className="p-3">Nombre</th>
                            <th className="p-3">Categoría</th>
                            <th className="p-3">Precio</th>
                            <th className="p-3 text-center">Miraflores</th>
                            <th className="p-3 text-center">Lince</th>
                            {puedeVerAdmin && (
                              <th className="p-3 text-center">Acción</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1f222a]">
                          {cartas.map((c) => {
                            const b = borradoresCartas[c.id] || c;
                            return (
                              <tr key={c.id}>
                                <td className="p-3 font-semibold text-white">
                                  {c.nombre}
                                </td>
                                <td className="p-3">
                                  {puedeVerAdmin && c.id > 0 ? (
                                    <select
                                      value={b.categoria}
                                      onChange={(e) =>
                                        editarBorradorCarta(
                                          c.id,
                                          "categoria",
                                          e.target.value as CategoriaCatalogo
                                        )
                                      }
                                      className="bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-white"
                                    >
                                      {CATEGORIAS_CATALOGO.map((cat) => (
                                        <option key={cat} value={cat}>
                                          {cat}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    b.categoria
                                  )}
                                </td>
                                <td className="p-3 text-[#e5b54f]">
                                  {puedeVerAdmin && c.id > 0 ? (
                                    <input
                                      type="number"
                                      min={0}
                                      step="0.5"
                                      value={b.precio}
                                      onChange={(e) =>
                                        editarBorradorCarta(
                                          c.id,
                                          "precio",
                                          Number(e.target.value)
                                        )
                                      }
                                      className="w-20 bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1"
                                    />
                                  ) : (
                                    `S/. ${b.precio.toFixed(2)}`
                                  )}
                                </td>
                                <td className="p-3 text-center">
                                  {b.miraflores}
                                </td>
                                <td className="p-3 text-center">{b.lince}</td>
                                {puedeVerAdmin && (
                                  <td className="p-3 text-center">
                                    <button
                                      type="button"
                                      disabled={c.id < 0}
                                      onClick={() =>
                                        solicitarGuardarFilaCartaAdmin(c.id)
                                      }
                                      className="px-3 py-1 rounded bg-[#d4a23c] text-[#121316] font-bold disabled:opacity-40"
                                    >
                                      Guardar
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tabGestion === "torneos_admin" && (
                  <div className="space-y-4">
                    <form
                      onSubmit={publicarTorneoRedes}
                      className="bg-[#14161b] border border-[#262932] rounded-lg p-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
                    >
                      <input
                        type="text"
                        placeholder="Título"
                        value={torneoTituloInput}
                        onChange={(e) => setTorneoTituloInput(e.target.value)}
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                      />
                      <input
                        type="text"
                        placeholder="Fecha"
                        value={torneoFechaInput}
                        onChange={(e) => setTorneoFechaInput(e.target.value)}
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                      />
                      <button
                        type="submit"
                        className="bg-[#d4a23c] text-[#121316] font-bold rounded px-4 py-2"
                      >
                        Publicar
                      </button>
                    </form>
                    {torneosNoticias.map((t) => (
                      <div
                        key={t.id}
                        className="bg-[#14161b] border border-[#262932] rounded p-4 flex justify-between text-xs"
                      >
                        <span>
                          <strong>{t.titulo}</strong> — {t.fechaEvento}
                        </span>
                        <button
                          type="button"
                          onClick={() => eliminarTorneoRedes(t.id)}
                          className="text-red-400"
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {tabGestion === "reportes" && (
                  <div className="bg-[#14161b] border border-[#262932] rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                    <div>
                      <span className="text-xs text-[#9ca3af] block">
                        Inventario
                      </span>
                      <span className="text-xl font-extrabold text-[#e5b54f]">
                        S/. {valorTotalInventario.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#9ca3af] block">
                        Comisiones
                      </span>
                      <span className="text-xl font-extrabold text-[#4ade80]">
                        S/. {comisionesTotalesPagadas.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#9ca3af] block">
                        Semana
                      </span>
                      <span className="text-xl font-extrabold text-white">
                        {custodiasSemana.length}
                      </span>
                    </div>
                  </div>
                )}

                {tabGestion === "cuentas" && puedeVerAdmin && (
                  <div className="space-y-4">
                    <form
                      onSubmit={crearCuentaDesdeAdmin}
                      className="bg-[#14161b] border border-[#262932] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
                    >
                      <input
                        type="text"
                        placeholder="Usuario"
                        value={nuevoUsuarioStaff}
                        onChange={(e) => setNuevoUsuarioStaff(e.target.value)}
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                      />
                      <input
                        type="text"
                        placeholder="Contraseña"
                        value={nuevoPasswordStaff}
                        onChange={(e) => setNuevoPasswordStaff(e.target.value)}
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                      />
                      <select
                        value={nuevoRolStaff}
                        onChange={(e) =>
                          setNuevoRolStaff(
                            e.target.value as "trabajador" | "admin"
                          )
                        }
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                      >
                        <option value="trabajador">Trabajador</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button
                        type="submit"
                        className="bg-[#d4a23c] text-[#121316] font-bold rounded px-4 py-2"
                      >
                        Crear
                      </button>
                    </form>
                    {cuentasStaff.map((acc) => (
                      <div
                        key={acc.id}
                        className="bg-[#14161b] border border-[#262932] rounded p-3 flex justify-between text-xs"
                      >
                        <span>
                          {acc.usuario} ({acc.rol})
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const n = window.prompt("Nueva clave:", acc.password);
                              if (n) cambiarClaveCuentaAdmin(acc.id, n);
                            }}
                            className="text-[#e5b54f]"
                          >
                            Clave
                          </button>
                          <button
                            type="button"
                            onClick={() => alternarEstadoCuentaAdmin(acc.id)}
                            className="text-[#9ca3af]"
                          >
                            {acc.activo ? "Suspender" : "Activar"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </>
      ) : (
        <>
          <header className="bg-[#0e1014]/95 border-b border-[#22252e] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => irVista("inicio")}
                className="text-left"
              >
                <EmblemaIntiTech />
              </button>

              <nav className="hidden md:flex items-center gap-5 text-xs sm:text-sm font-medium text-[#a3aab8]">
                {(
                  [
                    { id: "inicio", label: "Inicio" },
                    { id: "tienda", label: "Catálogo" },
                    { id: "torneos", label: "Torneos" },
                    { id: "sedes", label: "Sedes" },
                    { id: "custodia_stock", label: "Deja tu Carta" },
                  ] as { id: VistaPublica; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => irVista(item.id)}
                    className={
                      vistaPublica === item.id
                        ? "text-[#e5b54f] font-bold"
                        : "hover:text-white"
                    }
                  >
                    {item.label}
                  </button>
                ))}
                {usuarioCliente && !cuentaActiva && (
                  <button
                    type="button"
                    onClick={() => abrirMiCuenta("resumen")}
                    className="text-[#4ade80] font-semibold"
                  >
                    Mi Cuenta
                  </button>
                )}
              </nav>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCarritoAbierto(true)}
                  className="px-3 py-1.5 rounded-md bg-[#252219] border border-[#d4a23c]/60 text-[#e5b54f] font-bold text-xs tabular-nums"
                >
                  Carrito ({totalItemsCarrito})
                </button>

                {puedeVerStaff && cuentaActiva ? (
                  <button
                    type="button"
                    onClick={() => irVista("panel")}
                    className="px-3.5 py-1.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs"
                  >
                    Panel ({cuentaActiva.usuario})
                  </button>
                ) : usuarioCliente ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirMiCuenta("resumen")}
                      className="px-3 py-1.5 rounded-md bg-[#15251e] border border-[#2d5a43] text-[#4ade80] font-semibold text-xs max-w-[150px] truncate"
                    >
                      {clienteNombrePerfil.trim() || usuarioCliente.email}
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionCliente}
                      className="px-2.5 py-1.5 rounded-md bg-[#14161b] border border-[#2a2e38] text-[#9ca3af] text-xs"
                    >
                      Salir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPestañaModalLogin("cliente");
                      setModalLoginOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-md bg-[#1c1f26] border border-[#d4a23c]/50 text-[#e5b54f] font-bold text-xs"
                  >
                    Iniciar sesión
                  </button>
                )}
              </div>
            </div>
          </header>

          {vistaPublica === "inicio" ? (
            <main className="flex-1">
              <section className="border-b border-[#22252e] bg-[#101217]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <h1 className="text-3xl sm:text-5xl font-black text-white">
                      INTI TECH COLECCIONABLES
                    </h1>
                    <p className="text-sm sm:text-base text-[#b4bcc8]">
                      Cartas sueltas, sellados, mazos preconstruidos y
                      accesorios en Miraflores y Lince, con carrito por
                      WhatsApp y rastreo QR.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => irVista("tienda")}
                        className="px-5 py-2.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs sm:text-sm"
                      >
                        Ver Catálogo
                      </button>
                      <button
                        type="button"
                        onClick={() => irVista("custodia_stock")}
                        className="px-4 py-2.5 rounded-md bg-[#181a20] border border-[#2e3340] text-white text-xs sm:text-sm"
                      >
                        Deja tu Carta
                      </button>
                    </div>
                  </div>
                  <div className="lg:col-span-5">
                    {videoDestacadoHero?.tiktokUrl && (
                      <ReproductorTikTok url={videoDestacadoHero.tiktokUrl} />
                    )}
                  </div>
                </div>
              </section>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 space-y-10">
                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h2 className="text-lg font-extrabold text-white">
                        Catálogo de Cartas y Productos
                      </h2>
                      <p className="text-xs text-[#9ca3af]">
                        Agrega ítems al carrito para pedir por WhatsApp
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => irVista("tienda")}
                      className="text-xs font-bold text-[#e5b54f] hover:underline"
                    >
                      Ver todo ({cartas.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      placeholder="Buscar carta o producto..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-5 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2 text-xs text-white"
                    />
                    <select
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Todas las categorías</option>
                      {CATEGORIAS_CATALOGO.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-2 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todos">Juegos</option>
                      <option value="Magic">Magic</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-2 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Ambas sedes</option>
                      <option value="Miraflores">Miraflores</option>
                      <option value="Lince">Lince</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {cartasFiltradas.slice(0, 6).map(renderTarjetaCatalogo)}
                  </div>
                </section>

                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      {["todos", "Riftbound", "Magic", "Pokémon"].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setFiltroJuegoArena(tag)}
                          className={`px-3 py-1 rounded text-xs font-semibold border ${
                            filtroJuegoArena === tag
                              ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                              : "bg-[#14161b] border-[#262932] text-[#9ca3af]"
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                    {torneosFiltradosArena.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-2"
                      >
                        <h3 className="text-sm font-bold text-white">
                          {item.titulo}
                        </h3>
                        <p className="text-xs text-[#9ca3af]">
                          {item.fechaEvento} • {item.sede}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="lg:col-span-5 bg-[#14161b] border border-[#262932] rounded-lg p-4">
                    <ReproductorFacebook entrada={facebookEmbedParaInicio} />
                  </div>
                </section>
              </div>
            </main>
          ) : (
            <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
              {vistaPublica === "tienda" && (
                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <h1 className="text-lg font-extrabold text-white">
                    Catálogo ({cartasFiltradas.length})
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      placeholder="Buscar..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-5 bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Todas las categorías</option>
                      {CATEGORIAS_CATALOGO.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-2 bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs text-white"
                    >
                      <option value="todos">Juegos</option>
                      <option value="Magic">Magic</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-2 bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Ambas sedes</option>
                      <option value="Miraflores">Miraflores</option>
                      <option value="Lince">Lince</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {cartasFiltradas.map(renderTarjetaCatalogo)}
                  </div>
                </section>
              )}

              {vistaPublica === "torneos" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {torneosNoticias.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-2"
                    >
                      <h3 className="text-sm font-bold text-white">
                        {item.titulo}
                      </h3>
                      <p className="text-xs text-[#9ca3af]">
                        {item.descripcion}
                      </p>
                      {item.tiktokUrl && (
                        <ReproductorTikTok url={item.tiktokUrl} />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {vistaPublica === "sedes" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(["Miraflores", "Lince"] as const).map((sedeKey) => (
                    <div
                      key={sedeKey}
                      className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-2 text-xs"
                    >
                      <h2 className="text-base font-bold text-white">
                        {sedeKey}
                      </h2>
                      <p className="text-[#9ca3af]">
                        {CONFIG_SEDES[sedeKey].direccion}
                      </p>
                      <a
                        href={CONFIG_SEDES[sedeKey].mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-[#e5b54f] underline"
                      >
                        Ver en Maps
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {vistaPublica === "custodia_stock" && (
                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTabModuloPublico("consultar")}
                      className={`px-3 py-1.5 rounded text-xs font-bold ${
                        tabModuloPublico === "consultar"
                          ? "bg-[#d4a23c] text-[#121316]"
                          : "bg-[#0e1014] text-[#9ca3af]"
                      }`}
                    >
                      Rastrear QR
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCodigoGeneradoPaso1("");
                        setTabModuloPublico("preregistro");
                      }}
                      className={`px-3 py-1.5 rounded text-xs font-bold ${
                        tabModuloPublico === "preregistro"
                          ? "bg-[#d4a23c] text-[#121316]"
                          : "bg-[#0e1014] text-[#9ca3af]"
                      }`}
                    >
                      Registrar
                    </button>
                  </div>
                  {tabModuloPublico === "consultar" ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={codigoConsulta}
                        onChange={(e) => setCodigoConsulta(e.target.value)}
                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-xs font-mono text-white"
                      />
                      {(() => {
                        const match = encomiendas.find(
                          (e) =>
                            e.codigo.toUpperCase() ===
                            codigoConsulta.trim().toUpperCase()
                        );
                        if (!match) return null;
                        return (
                          <div className="bg-[#0e1014] border border-[#23262f] rounded p-4 flex items-center gap-4">
                            <div className="bg-white p-2 rounded">
                              <QRCodeSVG
                                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                  match.codigo
                                )}`}
                                size={110}
                              />
                            </div>
                            <div className="text-xs space-y-1">
                              <span className="font-mono font-bold text-[#e5b54f]">
                                #{match.codigo}
                              </span>
                              <p className="text-white font-bold">
                                {
                                  analizarDetallePaquete(match.detalleCarta)
                                    .textoLimpio
                                }
                              </p>
                              <p className="text-[#9ca3af]">
                                {match.estado} • {match.origen} →{" "}
                                {match.destino}
                              </p>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <>
                      {renderFormularioCustodiaDosPasos("bg-[#0e1014]", false)}
                      {ultimoCodigoCustodia && (
                        <p className="text-[#4ade80] text-xs">
                          Listo: {ultimoCodigoCustodia}
                        </p>
                      )}
                    </>
                  )}
                </section>
              )}

              {vistaPublica === "mi_cuenta" && (
                <section className="space-y-4">
                  {!usuarioCliente ? (
                    renderAccesoClienteBox("bg-[#14161b]")
                  ) : (
                    <>
                      <div className="flex gap-2 flex-wrap">
                        {(
                          [
                            "resumen",
                            "custodias",
                            "compras",
                            "perfil",
                            "seguridad",
                          ] as TabMiCuenta[]
                        ).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTabMiCuenta(t)}
                            className={`px-3 py-1.5 rounded text-xs font-bold ${
                              tabMiCuenta === t
                                ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]"
                                : "bg-[#14161b] text-[#9ca3af]"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      {tabMiCuenta === "resumen" && (
                        <div className="bg-[#14161b] border border-[#262932] rounded p-5 text-xs">
                          Custodias vinculadas: {historialCliente.length}
                        </div>
                      )}
                      {tabMiCuenta === "custodias" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {historialCliente.map((item) => (
                            <div
                              key={item.id}
                              className="bg-[#14161b] border border-[#262932] rounded p-4 text-xs space-y-2"
                            >
                              <span className="font-mono text-[#e5b54f]">
                                #{item.codigo}
                              </span>
                              <p className="text-white font-bold">
                                {item.estado}
                              </p>
                              <button
                                type="button"
                                onClick={() => setQrCustodiaModal(item)}
                                className="px-3 py-1 rounded bg-[#d4a23c] text-[#121316] font-bold"
                              >
                                Ver QR
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {tabMiCuenta === "perfil" && (
                        <form
                          onSubmit={guardarPerfilCliente}
                          className="bg-[#14161b] border border-[#262932] rounded p-5 max-w-md space-y-3 text-xs"
                        >
                          <input
                            type="text"
                            placeholder="Nombre"
                            value={clienteNombrePerfil}
                            onChange={(e) =>
                              setClienteNombrePerfil(e.target.value)
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                          />
                          <input
                            type="tel"
                            required
                            placeholder="WhatsApp (9 dígitos)"
                            value={clienteWhatsappPerfil}
                            onChange={(e) =>
                              setClienteWhatsappPerfil(e.target.value)
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                          />
                          <select
                            value={clienteSedePreferida}
                            onChange={(e) =>
                              setClienteSedePreferida(
                                e.target.value as "Miraflores" | "Lince"
                              )
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                          >
                            <option value="Miraflores">Miraflores</option>
                            <option value="Lince">Lince</option>
                          </select>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded bg-[#d4a23c] text-[#121316] font-bold"
                          >
                            Guardar
                          </button>
                        </form>
                      )}
                      {tabMiCuenta === "seguridad" && (
                        <form
                          onSubmit={cambiarClaveCliente}
                          className="bg-[#14161b] border border-[#262932] rounded p-5 max-w-md space-y-3 text-xs"
                        >
                          <input
                            type="password"
                            placeholder="Nueva clave"
                            value={clienteNuevaClave}
                            onChange={(e) => setClienteNuevaClave(e.target.value)}
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                          />
                          <input
                            type="password"
                            placeholder="Confirmar"
                            value={clienteConfirmarClave}
                            onChange={(e) =>
                              setClienteConfirmarClave(e.target.value)
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 rounded bg-[#d4a23c] text-[#121316] font-bold"
                          >
                            Actualizar
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </section>
              )}
            </main>
          )}
        </>
      )}

      {/* Drawer / Modal del Carrito de Compras (Punto 7) */}
      {carritoAbierto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex justify-end"
          onClick={() => setCarritoAbierto(false)}
        >
          <div
            className="bg-[#14161b] border-l border-[#2a2e38] w-full max-w-md h-full p-5 flex flex-col justify-between gap-4 text-xs overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#23262f] pb-3">
                <h3 className="text-base font-extrabold text-white">
                  Carrito ({totalItemsCarrito})
                </h3>
                <button
                  type="button"
                  onClick={() => setCarritoAbierto(false)}
                  className="text-[#9ca3af] hover:text-white"
                >
                  ✕
                </button>
              </div>

              {carrito.length === 0 ? (
                <p className="text-[#9ca3af] py-8 text-center">
                  Tu carrito está vacío. Agrega cartas o productos del catálogo.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {carrito.map((item) => (
                    <div
                      key={item.producto.id}
                      className="bg-[#0e1014] border border-[#23262f] rounded-md p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">
                          {item.producto.nombre}
                        </p>
                        <p className="text-[11px] text-[#9ca3af]">
                          {item.producto.categoria} • S/.{" "}
                          {(item.producto.precio * item.cantidad).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            cambiarCantidadCarrito(item.producto.id, -1)
                          }
                          className="w-6 h-6 rounded bg-[#1c1f26] text-white font-bold"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-bold">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            cambiarCantidadCarrito(item.producto.id, 1)
                          }
                          className="w-6 h-6 rounded bg-[#1c1f26] text-white font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {carrito.length > 0 && (
              <div className="space-y-3 border-t border-[#23262f] pt-4">
                <input
                  type="text"
                  placeholder="Tu nombre (opcional)"
                  value={nombrePedidoCarrito}
                  onChange={(e) => setNombrePedidoCarrito(e.target.value)}
                  className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                />
                <select
                  value={sedeCarrito}
                  onChange={(e) =>
                    setSedeCarrito(e.target.value as "Miraflores" | "Lince")
                  }
                  className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                >
                  <option value="Miraflores">Recojo en Miraflores</option>
                  <option value="Lince">Recojo en Lince</option>
                </select>
                <div className="flex justify-between text-sm font-extrabold text-[#e5b54f] tabular-nums">
                  <span>Total estimado</span>
                  <span>S/. {totalPrecioCarrito.toFixed(2)}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCarrito([])}
                    className="px-3 py-2.5 rounded bg-[#0e1014] border border-[#2a2e38] text-[#9ca3af]"
                  >
                    Vaciar
                  </button>
                  <button
                    type="button"
                    onClick={enviarCarritoPorWhatsapp}
                    className="flex-1 py-2.5 rounded bg-[#1f7a4c] hover:bg-[#25945c] text-white font-bold"
                  >
                    Pedir por WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Barra móvil */}
      {!enPanelInterno && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0e1014]/95 border-t border-[#23262f] grid grid-cols-4 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => irVista("inicio")}
            className="py-2.5 text-[#e5b54f]"
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => irVista("tienda")}
            className="py-2.5 text-[#9ca3af]"
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => setCarritoAbierto(true)}
            className="py-2.5 text-[#e5b54f]"
          >
            Carrito ({totalItemsCarrito})
          </button>
          <button
            type="button"
            onClick={() => {
              if (usuarioCliente) abrirMiCuenta("resumen");
              else {
                setPestañaModalLogin("cliente");
                setModalLoginOpen(true);
              }
            }}
            className="py-2.5 text-[#4ade80]"
          >
            {usuarioCliente ? "Cuenta" : "Entrar"}
          </button>
        </nav>
      )}

      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-5 right-5 z-50 bg-[#181a20] border border-[#d4a23c]/60 text-white text-xs font-semibold px-3.5 py-2 rounded-md">
          {toastMsg}
        </div>
      )}

      <footer className="bg-[#0e1014] border-t border-[#22252e] py-4 px-4 text-[11px] text-[#9ca3af] mt-auto">
        <div className="max-w-7xl mx-auto flex justify-between flex-wrap gap-2">
          <span>© 2026 INTI TECH COLECCIONABLES</span>
          <div className="flex gap-4">
            <a href={WHATSAPP_GENERAL_URL} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href={FACEBOOK_OFICIAL_URL} target="_blank" rel="noreferrer">
              Facebook
            </a>
            <a href={TIKTOK_OFICIAL_URL} target="_blank" rel="noreferrer">
              TikTok
            </a>
          </div>
        </div>
      </footer>

      {/* Modales restantes */}
      {usuarioCliente && !cuentaActiva && modalCompletarWhatsapp && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <form
            onSubmit={guardarWhatsappOnboarding}
            className="bg-[#14161b] border border-[#d4a23c]/60 rounded-xl max-w-md w-full p-6 space-y-3 text-xs"
          >
            <h3 className="text-base font-extrabold text-white">
              Registra tu WhatsApp
            </h3>
            <input
              type="tel"
              required
              placeholder="989826899"
              value={whatsappOnboardingInput}
              onChange={(e) => setWhatsappOnboardingInput(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            />
            <button
              type="submit"
              disabled={guardandoWhatsappOnboarding}
              className="w-full py-2.5 rounded bg-[#d4a23c] text-[#121316] font-bold"
            >
              Guardar y vincular
            </button>
          </form>
        </div>
      )}

      {custodiaModalRapido && cuentaActiva && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalDetalleCustodiaId(null)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-md w-full p-6 space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-mono font-bold text-white">
              #{custodiaModalRapido.codigo}
            </h3>
            <select
              value={estadoDraftDetalle}
              onChange={(e) =>
                setEstadoDraftDetalle(e.target.value as EstadoCustodia)
              }
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            >
              {ESTADOS_CUSTODIA.map((est) => (
                <option key={est} value={est}>
                  {est}
                </option>
              ))}
            </select>
            {estadoDraftDetalle === "Entregado" && (
              <input
                type="number"
                min={0}
                step="0.5"
                value={comisionModalInput}
                onChange={(e) => setComisionModalInput(Number(e.target.value))}
                className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded px-3 py-2 text-white"
              />
            )}
            <button
              type="button"
              onClick={() =>
                solicitarActualizarEstadoCustodia(
                  custodiaModalRapido.id,
                  estadoDraftDetalle,
                  comisionModalInput
                )
              }
              className="w-full py-2.5 rounded bg-[#1f7a4c] text-white font-bold"
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {modalLoginOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalLoginOpen(false)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-lg w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-2 gap-1.5 bg-[#0e1014] p-1 rounded text-xs font-bold">
              <button
                type="button"
                onClick={() => setPestañaModalLogin("cliente")}
                className={
                  pestañaModalLogin === "cliente"
                    ? "bg-[#252219] text-[#e5b54f] py-2 rounded"
                    : "text-[#9ca3af] py-2"
                }
              >
                Cliente
              </button>
              <button
                type="button"
                onClick={() => setPestañaModalLogin("staff")}
                className={
                  pestañaModalLogin === "staff"
                    ? "bg-[#252219] text-[#e5b54f] py-2 rounded"
                    : "text-[#9ca3af] py-2"
                }
              >
                Staff
              </button>
            </div>
            {pestañaModalLogin === "cliente" ? (
              renderAccesoClienteBox("bg-[#0e1014]")
            ) : (
              <form
                onSubmit={iniciarSesionStaff}
                className="space-y-3 text-xs"
              >
                <input
                  type="text"
                  value={usuarioLogin}
                  onChange={(e) => setUsuarioLogin(e.target.value)}
                  className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                />
                <input
                  type="password"
                  value={passwordLogin}
                  onChange={(e) => setPasswordLogin(e.target.value)}
                  className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
                />
                {errorLogin && <p className="text-red-400">{errorLogin}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-[#d4a23c] text-[#121316] font-bold"
                >
                  Entrar
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {qrCustodiaModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setQrCustodiaModal(null)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl p-6 text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white p-3 rounded inline-block">
              <QRCodeSVG
                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                  qrCustodiaModal.codigo
                )}`}
                size={180}
              />
            </div>
            <p className="font-mono text-xs text-[#e5b54f]">
              #{qrCustodiaModal.codigo}
            </p>
          </div>
        </div>
      )}

      {modalPerfilOpen && cuentaActiva && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalPerfilOpen(false)}
        >
          <form
            onSubmit={guardarCambiosPerfil}
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-md w-full p-6 space-y-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="file"
              accept="image/*"
              onChange={manejarFotoPerfil}
              className="text-[#e5b54f]"
            />
            <input
              type="text"
              value={perfilNombreDraft}
              onChange={(e) => setPerfilNombreDraft(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            />
            <select
              value={perfilSedeDraft}
              onChange={(e) =>
                setPerfilSedeDraft(e.target.value as "Miraflores" | "Lince")
              }
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            >
              <option value="Miraflores">Miraflores</option>
              <option value="Lince">Lince</option>
            </select>
            <input
              type="password"
              placeholder="Nueva clave"
              value={nuevaClavePerfil}
              onChange={(e) => setNuevaClavePerfil(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            />
            <input
              type="password"
              placeholder="Confirmar clave"
              value={confirmarClavePerfil}
              onChange={(e) => setConfirmarClavePerfil(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded px-3 py-2 text-white"
            />
            {errorPerfil && <p className="text-red-400">{errorPerfil}</p>}
            {avisoPerfil && <p className="text-[#4ade80]">{avisoPerfil}</p>}
            <button
              type="submit"
              className="w-full py-2 rounded bg-[#d4a23c] text-[#121316] font-bold"
            >
              Guardar
            </button>
          </form>
        </div>
      )}

      {modalNuevaCustodiaStaff && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalNuevaCustodiaStaff(false)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-xl w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {renderFormularioCustodiaDosPasos("bg-[#0e1014]", true)}
          </div>
        </div>
      )}

      {cartaDetalleModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setCartaDetalleModal(null)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-2xl w-full p-6 flex flex-col sm:flex-row gap-6 items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <ImagenCartaOficial carta={cartaDetalleModal} />
            <div className="space-y-3 text-xs flex-1 w-full">
              <span className="text-[#d4a23c] font-bold uppercase">
                {cartaDetalleModal.categoria} • {cartaDetalleModal.juego}
              </span>
              <h3 className="text-xl font-black text-white">
                {cartaDetalleModal.nombre}
              </h3>
              <p className="text-lg font-extrabold text-[#e5b54f]">
                S/. {cartaDetalleModal.precio.toFixed(2)}
              </p>
              <button
                type="button"
                onClick={() => {
                  agregarAlCarrito(cartaDetalleModal, 1);
                  setCartaDetalleModal(null);
                  setCarritoAbierto(true);
                }}
                className="w-full py-2.5 rounded bg-[#d4a23c] text-[#121316] font-bold"
              >
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmacion && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#14161b] border border-[#d4a23c]/50 rounded-xl max-w-md w-full p-6 space-y-4 text-xs">
            <p className="text-white font-bold">{confirmacion.detalle}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmacion(null)}
                className="px-4 py-2 rounded bg-[#0e1014] text-[#9ca3af]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={ejecutarConfirmacion}
                className="px-4 py-2 rounded bg-[#d4a23c] text-[#121316] font-bold"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {fotoModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setFotoModalUrl(null)}
        >
          <img
            src={fotoModalUrl}
            alt="Evidencia"
            className="max-h-[80vh] rounded"
          />
        </div>
      )}
    </div>
  );
}