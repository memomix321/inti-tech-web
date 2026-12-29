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

const CARTAS_POPULARES_DEMO: Carta[] = [
  {
    id: -101,
    nombre: "Sol Ring",
    juego: "Magic",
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
    nombre: "Rhystic Study",
    juego: "Magic",
    expansion: "Wilds of Eldraine: Enchanting Tales",
    rareza: "Mythic Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 175.0,
    miraflores: 2,
    lince: 2,
    imagen: "RS",
  },
  {
    id: -108,
    nombre: "Dragapult ex",
    juego: "Pokémon",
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
    nombre: "Charizard ex",
    juego: "Pokémon",
    expansion: "Obsidian Flames",
    rareza: "Double Rare",
    idioma: "Español",
    condicion: "Como Nuevo",
    precio: 55.0,
    miraflores: 2,
    lince: 3,
    imagen: "CZ",
  },
  {
    id: -110,
    nombre: "Greninja ex",
    juego: "Pokémon",
    expansion: "Twilight Masquerade",
    rareza: "Double Rare",
    idioma: "Inglés",
    condicion: "Como Nuevo",
    precio: 38.0,
    miraflores: 2,
    lince: 2,
    imagen: "GJ",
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
const TIKTOK_OFICIAL_URL =
  "https://www.tiktok.com/@intitechcoleccionables?is_from_webapp=1&sender_device=pc";
const FACEBOOK_OFICIAL_URL =
  "https://www.facebook.com/profile.php?id=61580326075812";
const WHATSAPP_GENERAL_URL =
  "https://wa.me/51989826899?text=Hola%20Inti%20Tech%20Coleccionables%2C%20quisiera%20consultar%20por%20cartas%2C%20stock%20o%20torneos.";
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
  {
    id: "acc-david",
    usuario: "IntiDavid",
    nombre: "David",
    password: "inti123",
    rol: "trabajador",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-luis",
    usuario: "IntiLuis",
    nombre: "Luis",
    password: "inti123",
    rol: "trabajador",
    sede: "Lince",
    activo: true,
  },
  {
    id: "acc-kevin",
    usuario: "IntiKevin",
    nombre: "Kevin",
    password: "inti123",
    rol: "trabajador",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-alex",
    usuario: "IntiAlex",
    nombre: "Alex",
    password: "inti123",
    rol: "trabajador",
    sede: "Lince",
    activo: true,
  },
  {
    id: "acc-ale",
    usuario: "IntiAle",
    nombre: "Ale",
    password: "inti123",
    rol: "trabajador",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-leo",
    usuario: "IntiLeo",
    nombre: "Leo",
    password: "inti123",
    rol: "trabajador",
    sede: "Lince",
    activo: true,
  },
  {
    id: "acc-cesartech",
    usuario: "Cesartech",
    nombre: "César",
    password: "admin123",
    rol: "admin",
    sede: "Miraflores",
    activo: true,
  },
  {
    id: "acc-gibrantech",
    usuario: "Gibrantech",
    nombre: "Gibrán",
    password: "admin123",
    rol: "admin",
    sede: "Lince",
    activo: true,
  },
  {
    id: "acc-pepetech",
    usuario: "pepetech",
    nombre: "Pepe",
    password: "admin123",
    rol: "admin",
    sede: "Miraflores",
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
  {
    id: -2,
    titulo: "Aprende a Jugar Riftbound desde Cero",
    fechaEvento: "Mesas Demo • Toda la Semana",
    sede: "Miraflores",
    juego: "Riftbound TCG",
    descripcion:
      "¿Nuevo en Riftbound? Ven por tu partida de demostración guiada por nuestro equipo y arma tu primer mazo competitivo.",
    tiktokUrl:
      "https://www.tiktok.com/@intitechcoleccionables/video/7666377708611570964",
  },
  {
    id: -3,
    titulo: "Precons MTG & Mazos Listos en Tienda",
    fechaEvento: "Stock Renovado • Viernes Commander",
    sede: "Lince",
    juego: "Magic: The Gathering",
    descripcion:
      "Miles de mazos preconstruidos disponibles para Commander y formatos casuales. Elige tu estrategia y entra directo a la mesa.",
    tiktokUrl:
      "https://www.tiktok.com/@intitechcoleccionables/video/7691810437884693780",
  },
  {
    id: -4,
    titulo: "Liga Oficial Play! Pokémon TCG",
    fechaEvento: "Sábados • 3:00 PM",
    sede: "Lince",
    juego: "Pokémon TCG",
    descripcion:
      "Formato Estándar oficial • Sobres de premio, cartas promo de liga e intercambio entre entrenadores.",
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
          if (typeof window !== "undefined") {
            const w = window as unknown as {
              tiktokEmbed?: { lib?: { render?: () => void } };
            };
            w.tiktokEmbed?.lib?.render?.();
          }
        }
      }
    };

    cargarEmbed();
    return () => {
      activo = false;
      controller.abort();
    };
  }, [url]);

  useEffect(() => {
    if (!embedHtml) return;
    const existing = document.querySelector(
      'script[src="https://www.tiktok.com/embed.js"]'
    );
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.tiktok.com/embed.js";
      script.async = true;
      document.body.appendChild(script);
    } else {
      const w = window as unknown as {
        tiktokEmbed?: { lib?: { render?: () => void } };
      };
      w.tiktokEmbed?.lib?.render?.();
    }
  }, [embedHtml]);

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
          className="rounded-lg overflow-hidden border border-[#2e323c] bg-[#0e1013] [&>blockquote]:!m-0 [&>blockquote]:!w-full [&>blockquote]:!max-w-full [&>blockquote]:!min-w-0 [&>blockquote>div]:!w-full [&>blockquote>div]:!max-w-full [&>blockquote>section]:!w-full [&>blockquote>section]:!max-w-full [&>blockquote>section]:!min-w-0 [&_iframe]:!max-w-full"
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

  return (
    <div className="rounded-lg border border-[#2e323c] bg-[#0e1013] p-4 text-center text-xs text-[#9ca3af] space-y-2">
      <p>Abre este clip directamente en nuestro TikTok oficial.</p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-block px-3.5 py-1.5 rounded-md bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold"
      >
        Ver en @intitechcoleccionables
      </a>
    </div>
  );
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

      // Si en Supabase ya hay una URL válida (http/https), úsala directo
      if (carta.imagen && /^https?:\/\//i.test(carta.imagen.trim())) {
        if (activo) {
          setUrlImagen(carta.imagen.trim());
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
                data?.image_uris?.large ||
                null
              : data?.image_uris?.large ||
                data?.card_faces?.[0]?.image_uris?.large ||
                data?.image_uris?.png ||
                data?.image_uris?.normal ||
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
        // Abortado por cambio rápido o fallo de red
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
  }, [carta.id, carta.juego, carta.nombre, carta.imagen, compacta]);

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
      : carta.nombre.slice(0, 2).toUpperCase();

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
      <span className="text-[10px] uppercase tracking-wider text-[#9ca3af] font-bold">
        {carta.juego}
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

  // Auth de Cliente (Google / Correo / Invitado)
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

  // Mi Cuenta (Cliente logueado)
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

  // Admin: crear o editar cuentas de trabajadores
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

  // Torneos y Noticias con TikTok + Facebook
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

  // Navegación pública y gestión (sincronizada con URL para F5)
  const [vistaPublica, setVistaPublica] = useState<VistaPublica>("inicio");
  const [tabGestion, setTabGestion] = useState<TabGestion>("custodias");
  const [tabModuloPublico, setTabModuloPublico] = useState<
    "consultar" | "preregistro" | "historial"
  >("consultar");

  // Toast discreto de fluidez
  const [toastMsg, setToastMsg] = useState<string>("");

  const [juegoFiltro, setJuegoFiltro] = useState<string>("todos");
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

  // Formulario Deja tu Carta / Nueva Custodia (sin tipo de paquete ni comisión pública)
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

  // Filtros, selección múltiple y modal rápido Panel de Gestión (Puntos 3 y 4)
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

  // Formulario Nueva Carta Admin
  const [nuevaNombre, setNuevaNombre] = useState<string>("");
  const [nuevaJuego, setNuevaJuego] = useState<"Pokémon" | "Magic">("Magic");
  const [nuevaExpansion, setNuevaExpansion] = useState<string>("");
  const [nuevaRareza, setNuevaRareza] = useState<string>("Rare");
  const [nuevaIdioma, setNuevaIdioma] = useState<string>("Inglés");
  const [nuevaCondicion, setNuevaCondicion] =
    useState<CondicionCarta>("Como Nuevo");
  const [nuevaPrecio, setNuevaPrecio] = useState<number>(50);
  const [nuevaMiraflores, setNuevaMiraflores] = useState<number>(1);
  const [nuevaLince, setNuevaLince] = useState<number>(1);
  const [errorAdminCarta, setErrorAdminCarta] = useState<string>("");
  const [avisoAdminCarta, setAvisoAdminCarta] = useState<string>("");

  // Consulta Ticket Público
  const [codigoConsulta, setCodigoConsulta] = useState<string>("CUST-2001");
  const [fotoModalUrl, setFotoModalUrl] = useState<string | null>(null);
  const [origenAppUrl, setOrigenAppUrl] = useState<string>(
    "http://localhost:3000"
  );
  const [ahoraMs, setAhoraMs] = useState<number>(0);

  const rol: RolUsuario = cuentaActiva ? cuentaActiva.rol : "usuario";
  const puedeVerStaff = rol === "trabajador" || rol === "admin";
  const puedeVerAdmin = rol === "admin";

  const mostrarToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Cierre de modales con tecla Esc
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
        setConfirmacion(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Sincronizar URL con vista y pestañas para que F5 mantenga la sección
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
    if (nextVista === "mi_cuenta") {
      params.set("tab", nextCuentaTab);
    } else {
      params.delete("tab");
    }
    if (nextVista === "panel") {
      params.set("panelTab", nextPanelTab);
    } else {
      params.delete("panelTab");
    }
    if (nextVista === "custodia_stock") {
      params.set("custodiaTab", nextCustodiaTab);
    } else {
      params.delete("custodiaTab");
    }
    const qs = params.toString();
    const nuevaUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState(null, "", nuevaUrl);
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
      {
        p_user_id: user.id,
        p_email: user.email || "",
        p_whatsapp: tel9,
      }
    );

    if (error) {
      mostrarToast(`No se pudo enlazar paquetes previos: ${error.message}`);
      return 0;
    }

    const { data: custodiasDb } = await supabase
      .from("custodias")
      .select("*")
      .order("id", { ascending: false });

    if (custodiasDb) {
      setEncomiendas(custodiasDb.map(mapearCustodiaDesdeDb));
    }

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
    if (!cuenta) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(cuenta));
    }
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

  // Auth Cliente: Google OAuth
  const iniciarSesionGoogleCliente = async () => {
    setErrorAuthCliente("");
    setAvisoAuthCliente("");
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
    if (error) {
      setErrorAuthCliente(`No se pudo iniciar con Google: ${error.message}`);
    }
  };

  // Auth Cliente: Correo y contraseña (login o registro con WhatsApp)
  const enviarAuthCorreoCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAuthCliente("");
    setAvisoAuthCliente("");

    const emailLimpio = correoClienteInput.trim();
    const passLimpia = claveClienteInput.trim();
    const tel9 = normalizarWhatsapp9(whatsappRegistroInput);

    if (!emailLimpio || passLimpia.length < 6) {
      setErrorAuthCliente(
        "Ingresa un correo válido y una contraseña de al menos 6 caracteres."
      );
      return;
    }

    if (modoAuthCorreo === "registro" && tel9.length < 9) {
      setErrorAuthCliente(
        "Ingresa tu número de WhatsApp de 9 dígitos para enlazar tus paquetes."
      );
      return;
    }

    setCargandoAuthCliente(true);
    if (modoAuthCorreo === "registro") {
      const { data, error } = await supabase.auth.signUp({
        email: emailLimpio,
        password: passLimpia,
        options: {
          data: { whatsapp: tel9 },
        },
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
          const vinculados = await ejecutarMatchRetroactivo(data.user, tel9);
          setModalLoginOpen(false);
          abrirMiCuenta("resumen");
          mostrarToast(
            vinculados > 0
              ? `Cuenta creada. Se vincularon ${vinculados} paquete(s) previos.`
              : "Cuenta creada."
          );
          return;
        }
      }
      setAvisoAuthCliente(
        "Cuenta creada. Confirma tu correo y al entrar se vincularán los paquetes de tu WhatsApp."
      );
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
        const metaTel = normalizarWhatsapp9(
          String((data.user.user_metadata as Record<string, unknown>)?.whatsapp || "")
        );
        if (metaTel.length >= 9) {
          await ejecutarMatchRetroactivo(data.user, metaTel);
        }
        setModalLoginOpen(false);
        abrirMiCuenta("resumen");
        mostrarToast(`Sesión iniciada como ${data.user.email}`);
      }
    }
  };

  const guardarWhatsappOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioCliente) return;
    const tel9 = normalizarWhatsapp9(whatsappOnboardingInput);
    if (tel9.length < 9) {
      mostrarToast("Ingresa un número de WhatsApp válido de 9 dígitos.");
      return;
    }

    setGuardandoWhatsappOnboarding(true);
    const { data, error } = await supabase.auth.updateUser({
      data: { whatsapp: tel9 },
    });
    setGuardandoWhatsappOnboarding(false);

    if (error) {
      mostrarToast(`No se pudo guardar el WhatsApp: ${error.message}`);
      return;
    }

    const userActualizado = data.user || usuarioCliente;
    setUsuarioCliente(userActualizado);
    setClienteWhatsappPerfil(tel9);
    setModalCompletarWhatsapp(false);

    const vinculados = await ejecutarMatchRetroactivo(userActualizado, tel9);
    mostrarToast(
      vinculados > 0
        ? `WhatsApp guardado. Se vincularon ${vinculados} paquete(s) previos.`
        : "WhatsApp guardado correctamente."
    );
  };

  const guardarPerfilCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioCliente) return;
    const tel9 = normalizarWhatsapp9(clienteWhatsappPerfil);
    if (tel9.length < 9) {
      setErrorPerfilCliente("Ingresa un número de WhatsApp válido de 9 dígitos.");
      return;
    }

    setErrorPerfilCliente("");
    setAvisoPerfilCliente("");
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
      setErrorPerfilCliente(`No se pudo guardar tu perfil: ${error.message}`);
      return;
    }

    const userActualizado = data.user || usuarioCliente;
    setUsuarioCliente(userActualizado);
    setClienteWhatsappPerfil(tel9);
    setOrigenCustodia(clienteSedePreferida);
    const vinculados = await ejecutarMatchRetroactivo(userActualizado, tel9);
    setAvisoPerfilCliente(
      vinculados > 0
        ? `Perfil guardado. Se vincularon ${vinculados} paquete(s) previos.`
        : "Perfil guardado. Tu sede preferida se usará automáticamente en Deja tu Carta."
    );
    mostrarToast("Perfil actualizado");
  };

  const cambiarClaveCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorClaveCliente("");
    setAvisoClaveCliente("");

    if (clienteNuevaClave.trim().length < 6) {
      setErrorClaveCliente(
        "La nueva contraseña debe tener al menos 6 caracteres."
      );
      return;
    }
    if (clienteNuevaClave.trim() !== clienteConfirmarClave.trim()) {
      setErrorClaveCliente(
        "La nueva contraseña y su confirmación no coinciden."
      );
      return;
    }

    setGuardandoClaveCliente(true);
    const { error } = await supabase.auth.updateUser({
      password: clienteNuevaClave.trim(),
    });
    setGuardandoClaveCliente(false);

    if (error) {
      setErrorClaveCliente(`Error al cambiar contraseña: ${error.message}`);
      return;
    }

    setClienteNuevaClave("");
    setClienteConfirmarClave("");
    setAvisoClaveCliente("Contraseña actualizada correctamente.");
    mostrarToast("Contraseña actualizada");
  };

  const cerrarSesionCliente = async () => {
    await supabase.auth.signOut();
    setUsuarioCliente(null);
    setModoAccesoCliente("invitado");
    setModalCompletarWhatsapp(false);
    setAvisoAuthCliente("");
    setErrorAuthCliente("");
    if (vistaPublica === "mi_cuenta") {
      irVista("inicio");
    }
    if (tabModuloPublico === "historial") {
      setTabModuloPublico("preregistro");
    }
    mostrarToast("Sesión de cliente cerrada");
  };

  const sincronizarCuentaEnDb = async (
    cuenta: CuentaStaff
  ): Promise<boolean> => {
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

    if (error) {
      mostrarToast(`No se pudo sincronizar en DB: ${error.message}`);
      return false;
    }
    return true;
  };

  const iniciarSesionStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLogin("");
    const userLimpio = usuarioLogin.trim().toLowerCase();
    const passLimpia = passwordLogin.trim();

    let encontrada = cuentasStaff.find(
      (c) =>
        c.usuario.trim().toLowerCase() === userLimpio &&
        c.password.trim() === passLimpia
    );

    if (!encontrada) {
      encontrada = CUENTAS_INICIALES.find(
        (c) =>
          c.usuario.trim().toLowerCase() === userLimpio &&
          c.password.trim() === passLimpia
      );
    }

    if (!encontrada) {
      setErrorLogin("Usuario o contraseña incorrectos.");
      return;
    }

    if (!encontrada.activo) {
      setErrorLogin(
        "Esta cuenta está desactivada. Consulta con el administrador."
      );
      return;
    }

    const actualizada: CuentaStaff = {
      ...encontrada,
      ultimoAcceso: new Date().toLocaleString("es-PE"),
    };

    setCuentasStaff((prev) => {
      const existe = prev.some(
        (c) => c.usuario.toLowerCase() === actualizada.usuario.toLowerCase()
      );
      return existe
        ? prev.map((c) =>
            c.usuario.toLowerCase() === actualizada.usuario.toLowerCase()
              ? actualizada
              : c
          )
        : [...prev, actualizada];
    });
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    setVistaPublica("panel");
    setTabGestion("custodias");
    sincronizarUrl("panel", tabMiCuenta, "custodias");
    setModalLoginOpen(false);
    setPasswordLogin("");
    mostrarToast(`Bienvenido, ${actualizada.usuario}`);
    await sincronizarCuentaEnDb(actualizada);
  };

  const cerrarSesionStaff = () => {
    setCuentaActiva(null);
    guardarSesionLocal(null);
    setModalPerfilOpen(false);
    irVista("inicio");
    mostrarToast("Sesión staff cerrada");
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
    setErrorPerfil("");
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imgComprimida = await comprimirImagen(file, 320);
      setPerfilAvatarDraft(imgComprimida);
    } catch {
      setErrorPerfil("No se pudo cargar la foto de perfil.");
    }
  };

  const guardarCambiosPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cuentaActiva) return;
    setErrorPerfil("");
    setAvisoPerfil("");

    if (!perfilNombreDraft.trim()) {
      setErrorPerfil("El nombre visible no puede estar vacío.");
      return;
    }

    let claveFinal = cuentaActiva.password;
    if (nuevaClavePerfil.trim() || confirmarClavePerfil.trim()) {
      if (nuevaClavePerfil.trim().length < 4) {
        setErrorPerfil("La nueva contraseña debe tener al menos 4 caracteres.");
        return;
      }
      if (nuevaClavePerfil.trim() !== confirmarClavePerfil.trim()) {
        setErrorPerfil("La nueva contraseña y su confirmación no coinciden.");
        return;
      }
      claveFinal = nuevaClavePerfil.trim();
    }

    const actualizada: CuentaStaff = {
      ...cuentaActiva,
      nombre: perfilNombreDraft.trim(),
      sede: perfilSedeDraft,
      avatarUrl: perfilAvatarDraft || undefined,
      password: claveFinal,
    };

    setCuentasStaff((prev) =>
      prev.map((c) => (c.id === actualizada.id ? actualizada : c))
    );
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    setNuevaClavePerfil("");
    setConfirmarClavePerfil("");
    const ok = await sincronizarCuentaEnDb(actualizada);
    setAvisoPerfil(
      ok
        ? "Perfil y contraseña actualizados."
        : "Actualizado en sesión local; revisa permisos de DB."
    );
  };

  const crearCuentaDesdeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCuentaAdmin("");
    setAvisoCuentaAdmin("");
    if (!puedeVerAdmin) return;

    const userClean = nuevoUsuarioStaff.trim();
    if (!userClean || !nuevoPasswordStaff.trim()) {
      setErrorCuentaAdmin(
        "Ingresa el nombre de usuario (ej. IntiSofia) y una contraseña."
      );
      return;
    }

    const yaExiste = cuentasStaff.some(
      (c) => c.usuario.toLowerCase() === userClean.toLowerCase()
    );
    if (yaExiste) {
      setErrorCuentaAdmin(`El usuario "${userClean}" ya existe.`);
      return;
    }

    const nuevaCuenta: CuentaStaff = {
      id: `acc-${Date.now()}`,
      usuario: userClean,
      nombre: nuevoNombreStaff.trim() || userClean.replace(/^Inti/i, ""),
      password: nuevoPasswordStaff.trim(),
      rol: nuevoRolStaff,
      sede: nuevaSedeStaff,
      activo: true,
    };

    setCuentasStaff((prev) => [...prev, nuevaCuenta]);
    setNuevoUsuarioStaff("");
    setNuevoNombreStaff("");
    setNuevoPasswordStaff("inti123");
    const ok = await sincronizarCuentaEnDb(nuevaCuenta);
    setAvisoCuentaAdmin(
      ok
        ? `Cuenta "${nuevaCuenta.usuario}" creada.`
        : `Cuenta "${nuevaCuenta.usuario}" creada en memoria (error al guardar en DB).`
    );
  };

  const cambiarClaveCuentaAdmin = async (id: string, nuevaClave: string) => {
    if (!puedeVerAdmin || !nuevaClave.trim()) return;
    const objetivo = cuentasStaff.find((c) => c.id === id);
    if (!objetivo) return;
    const actualizada = { ...objetivo, password: nuevaClave.trim() };
    setCuentasStaff((prev) =>
      prev.map((c) => (c.id === id ? actualizada : c))
    );
    if (cuentaActiva?.id === id) {
      setCuentaActiva(actualizada);
      guardarSesionLocal(actualizada);
    }
    const ok = await sincronizarCuentaEnDb(actualizada);
    setAvisoCuentaAdmin(
      ok
        ? `Contraseña de ${objetivo.usuario} actualizada.`
        : `Clave cambiada en memoria para ${objetivo.usuario} (error en DB).`
    );
  };

  const alternarEstadoCuentaAdmin = async (id: string) => {
    if (!puedeVerAdmin) return;
    const objetivo = cuentasStaff.find((c) => c.id === id);
    if (!objetivo) return;
    const actualizada = { ...objetivo, activo: !objetivo.activo };
    setCuentasStaff((prev) =>
      prev.map((c) => (c.id === id ? actualizada : c))
    );
    const ok = await sincronizarCuentaEnDb(actualizada);
    setAvisoCuentaAdmin(
      ok
        ? `Cuenta ${objetivo.usuario} marcada como ${
            actualizada.activo ? "ACTIVA" : "SUSPENDIDA"
          }.`
        : `Estado actualizado en memoria para ${objetivo.usuario} (error en DB).`
    );
  };

  const publicarTorneoRedes = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorTorneoAdmin("");
    setAvisoTorneoAdmin("");
    if (!puedeVerStaff || !cuentaActiva) return;

    if (!torneoTituloInput.trim() || !torneoFechaInput.trim()) {
      setErrorTorneoAdmin(
        "Ingresa al menos el título del torneo/noticia y la fecha u hora."
      );
      return;
    }

    const tiktokLimpio = torneoTiktokInput.trim();
    if (tiktokLimpio && !tiktokLimpio.includes("tiktok.com")) {
      setErrorTorneoAdmin(
        "El enlace de TikTok debe ser una URL válida (ej. https://www.tiktok.com/@intitechcoleccionables/video/...)."
      );
      return;
    }

    const fbLimpio = torneoFacebookInput.trim();
    if (fbLimpio && !fbLimpio.includes("facebook.com")) {
      setErrorTorneoAdmin(
        "Pega un enlace de publicación de Facebook o el código <iframe> oficial de Facebook."
      );
      return;
    }

    const payload = {
      titulo: torneoTituloInput.trim(),
      fecha_evento: torneoFechaInput.trim(),
      sede: torneoSedeInput,
      juego: torneoJuegoInput.trim() || "TCG",
      descripcion:
        torneoDescInput.trim() ||
        "Inscripciones abiertas en mostrador o por nuestras redes oficiales.",
      tiktok_url: tiktokLimpio || null,
      facebook_embed: fbLimpio || null,
      publicado_por: cuentaActiva.usuario,
    };

    const { data, error } = await supabase
      .from("noticias_torneos")
      .insert([payload])
      .select()
      .single();

    if (error) {
      const fallbackItem: NoticiaTorneo = {
        id: -Date.now(),
        titulo: payload.titulo,
        fechaEvento: payload.fecha_evento,
        sede: payload.sede,
        juego: payload.juego,
        descripcion: payload.descripcion,
        tiktokUrl: payload.tiktok_url || undefined,
        facebookEmbed: payload.facebook_embed || undefined,
        publicadoPor: payload.publicado_por,
      };
      setTorneosNoticias((prev) => [fallbackItem, ...prev]);
      setAvisoTorneoAdmin("Publicado en pantalla.");
    } else if (data) {
      const creado: NoticiaTorneo = {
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
        publicadoPor: data.publicado_por ? String(data.publicado_por) : undefined,
      };
      setTorneosNoticias((prev) => [creado, ...prev]);
      setAvisoTorneoAdmin(
        `Publicación "${creado.titulo}" guardada y visible en Inicio y Torneos.`
      );
    }

    setTorneoTituloInput("");
    setTorneoFechaInput("");
    setTorneoDescInput("");
    setTorneoTiktokInput("");
    setTorneoFacebookInput("");
  };

  const eliminarTorneoRedes = async (id: number) => {
    if (!puedeVerStaff) return;
    if (id > 0) {
      await supabase.from("noticias_torneos").delete().eq("id", id);
    }
    setTorneosNoticias((prev) => prev.filter((t) => t.id !== id));
    setAvisoTorneoAdmin("Publicación eliminada.");
  };

  useEffect(() => {
    setAhoraMs(Date.now());

    const aplicarParametrosUrl = () => {
      if (typeof window === "undefined") return;
      setOrigenAppUrl(window.location.origin);

      const sesionStaffActiva = leerSesionStaffStorage();
      if (sesionStaffActiva) {
        setCuentaActiva(sesionStaffActiva);
      }

      const params = new URLSearchParams(window.location.search);
      const pedidoParam = params.get("pedido");
      const vistaParam = params.get("vista") as VistaPublica | null;
      const seccionParam = params.get("seccion");
      const tabParam = params.get("tab") as TabMiCuenta | null;
      const panelTabParam = params.get("panelTab") as TabGestion | null;
      const custodiaTabParam = params.get("custodiaTab") as
        | "consultar"
        | "preregistro"
        | "historial"
        | null;

      if (tabParam && TABS_CUENTA_VALIDOS.includes(tabParam)) {
        setTabMiCuenta(tabParam);
      }
      if (panelTabParam && TABS_GESTION_VALIDOS.includes(panelTabParam)) {
        setTabGestion(panelTabParam);
      }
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
        if (vistaParam === "panel" && !sesionStaffActiva) {
          setVistaPublica("inicio");
        } else {
          setVistaPublica(vistaParam);
        }
      } else if (seccionParam === "cuenta") {
        setVistaPublica("mi_cuenta");
        setTabMiCuenta("resumen");
      } else if (seccionParam === "historial") {
        setVistaPublica("mi_cuenta");
        setTabMiCuenta("custodias");
      }
    };

    if (typeof window !== "undefined") {
      aplicarParametrosUrl();
      window.addEventListener("popstate", aplicarParametrosUrl);
    }

    const cargarSesionClienteInicial = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUsuarioCliente(data.user);
        const provider = data.user.app_metadata?.provider;
        setModoAccesoCliente(provider === "google" ? "google" : "correo");
        sincronizarMetadataCliente(data.user);
        const metaTel = normalizarWhatsapp9(
          String(
            (data.user.user_metadata as Record<string, unknown>)?.whatsapp || ""
          )
        );
        if (metaTel.length >= 9) {
          await ejecutarMatchRetroactivo(data.user, metaTel);
        }
      }
    };
    cargarSesionClienteInicial();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const u = session?.user ?? null;
        setUsuarioCliente(u);
        if (u) {
          const provider = u.app_metadata?.provider;
          setModoAccesoCliente(provider === "google" ? "google" : "correo");
          sincronizarMetadataCliente(u);
          const metaTel = normalizarWhatsapp9(
            String((u.user_metadata as Record<string, unknown>)?.whatsapp || "")
          );
          if (event === "SIGNED_IN") {
            if (metaTel.length >= 9) {
              await ejecutarMatchRetroactivo(u, metaTel);
            }
            const params =
              typeof window !== "undefined"
                ? new URLSearchParams(window.location.search)
                : null;
            const vinoDeOAuth = params?.get("vista") === "mi_cuenta";
            if (vinoDeOAuth || modalLoginOpen) {
              setModalLoginOpen(false);
              setVistaPublica("mi_cuenta");
              setTabMiCuenta("resumen");
              sincronizarUrl("mi_cuenta", "resumen");
            }
          }
        }
      }
    );

    const cargarDatosIniciales = async () => {
      setCargandoDb(true);
      setErrorDb("");

      const { data: cuentasDb } = await supabase
        .from("cuentas_staff")
        .select("*");
      if (cuentasDb && cuentasDb.length > 0) {
        const mapeadasCuentas: CuentaStaff[] = cuentasDb.map((row) => ({
          id: String(row.id),
          usuario: String(row.usuario).trim(),
          nombre: String(row.nombre).trim(),
          password: String(row.password).trim(),
          rol: row.rol === "admin" ? "admin" : "trabajador",
          sede: row.sede === "Lince" ? "Lince" : "Miraflores",
          avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
          activo: row.activo !== false,
          ultimoAcceso: row.ultimo_acceso
            ? String(row.ultimo_acceso)
            : undefined,
        }));
        const idsExistentes = new Set(
          mapeadasCuentas.map((c) => c.usuario.toLowerCase())
        );
        const combinadas = [
          ...mapeadasCuentas,
          ...CUENTAS_INICIALES.filter(
            (c) => !idsExistentes.has(c.usuario.toLowerCase())
          ),
        ];
        setCuentasStaff(combinadas);
      }

      const { data: torneosDb } = await supabase
        .from("noticias_torneos")
        .select("*")
        .order("id", { ascending: false });
      if (torneosDb && torneosDb.length > 0) {
        const desdeDb = torneosDb.map((row) => ({
          id: Number(row.id),
          titulo: String(row.titulo),
          fechaEvento: String(row.fecha_evento),
          sede: (row.sede as "Miraflores" | "Lince" | "Ambas") || "Miraflores",
          juego: String(row.juego),
          descripcion: String(row.descripcion),
          tiktokUrl: row.tiktok_url ? String(row.tiktok_url) : undefined,
          facebookEmbed: row.facebook_embed
            ? String(row.facebook_embed)
            : undefined,
          publicadoPor: row.publicado_por
            ? String(row.publicado_por)
            : undefined,
        }));
        setTorneosNoticias([...desdeDb, ...TORNEOS_INICIALES]);
      }

      const { data: cartasDb, error: errCartas } = await supabase
        .from("cartas")
        .select("*")
        .order("id", { ascending: true });

      if (errCartas) {
        setCartas(CARTAS_POPULARES_DEMO);
        const mapaDemo: Record<number, Carta> = {};
        for (const c of CARTAS_POPULARES_DEMO) {
          mapaDemo[c.id] = { ...c };
        }
        setBorradoresCartas(mapaDemo);
        setCargandoDb(false);
        return;
      }

      const listaCartas =
        cartasDb && cartasDb.length > 0
          ? (cartasDb.map((c) => ({
              ...c,
              precio: Number(c.precio),
              miraflores: Number(c.miraflores),
              lince: Number(c.lince),
            })) as Carta[])
          : CARTAS_POPULARES_DEMO;

      setCartas(listaCartas);
      const mapaBorradores: Record<number, Carta> = {};
      for (const c of listaCartas) {
        mapaBorradores[c.id] = { ...c };
      }
      setBorradoresCartas(mapaBorradores);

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
        const mapeadas = custodiasDb.map(mapearCustodiaDesdeDb);
        setEncomiendas(mapeadas);
        if (mapeadas.length > 0) {
          setCustodiaSeleccionadaId(mapeadas[0].id);
          setEstadoDraftDetalle(mapeadas[0].estado);
          if (!window.location.search.includes("pedido=")) {
            setCodigoConsulta(mapeadas[0].codigo);
          }
        }
      }

      setCargandoDb(false);
    };

    cargarDatosIniciales();

    return () => {
      authListener?.subscription.unsubscribe();
      window.removeEventListener("popstate", aplicarParametrosUrl);
    };
  }, [modalLoginOpen]);

  const cartasFiltradas = cartas.filter((c) => {
    const coincideJuego = juegoFiltro === "todos" || c.juego === juegoFiltro;
    const coincideSede =
      sedeFiltroPublico === "todas" ||
      (sedeFiltroPublico === "Miraflores" && c.miraflores > 0) ||
      (sedeFiltroPublico === "Lince" && c.lince > 0);
    const coincideTexto =
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.expansion.toLowerCase().includes(busqueda.toLowerCase());
    return coincideJuego && coincideSede && coincideTexto;
  });

  const manejarSeleccionFoto = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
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
      setErrorCustodia(
        "No se pudo procesar la foto seleccionada. Intenta con otra imagen."
      );
    }
  };

  // PASO 1: Registra los datos y entrega el código CUST-XXXX (sin tipo de paquete ni comisión pública)
  const generarCodigoPreRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCustodia("");

    if (!compradorInput.trim()) {
      setErrorCustodia("Completa el nombre de quien recoge la carta o paquete.");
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
    const siguienteNum = Math.max(!isNaN(numDb) ? numDb : 2000, maxLocal) + 1;
    const codigoCustodia = `CUST-${siguienteNum}`;

    const marcaTiempo = Date.now();
    setAhoraMs(marcaTiempo);

    const detalleFormateado = "Carta / Paquete en custodia";
    const autorRegistro = cuentaActiva
      ? cuentaActiva.usuario
      : usuarioCliente?.email
      ? `Cliente (${usuarioCliente.email})`
      : "Cliente (Invitado)";

    const nombreQuienDeja = cuentaActiva
      ? cuentaActiva.nombre
      : clienteNombrePerfil.trim() ||
        usuarioCliente?.email ||
        "Entrega en tienda";

    const contactoRecogeLimpio =
      normalizarWhatsapp9(contactoCompradorInput) ||
      contactoCompradorInput.trim() ||
      "No indicado";

    const payload = {
      codigo: codigoCustodia,
      fecha_registro: new Date(marcaTiempo).toISOString(),
      vendedor: nombreQuienDeja,
      contacto_vendedor: clienteWhatsappPerfil.trim() || "No requerido",
      comprador: compradorInput.trim(),
      contacto_comprador: contactoRecogeLimpio,
      detalle_carta: detalleFormateado,
      condicion: "Como Nuevo",
      comision_servicio: 0,
      comision_pagada: false,
      monto_cobro: 0,
      origen: origenCustodia,
      destino: destinoCustodia,
      estado: "Pre-registrado",
      foto_url: null,
      gestionado_por: autorRegistro,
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
      setErrorCustodia(
        `No se pudo generar el código en Supabase: ${
          error?.message || "Error desconocido"
        }`
      );
      return;
    }

    const creada: EncomiendaCliente = mapearCustodiaDesdeDb(data);
    setEncomiendas((prev) => [creada, ...prev]);
    setIdCustodiaPaso1(creada.id);
    setCodigoGeneradoPaso1(creada.codigo);
    setFotoBase64Input("");
    setNombreFotoInput("");
    mostrarToast(`Código ${creada.codigo} generado`);
  };

  // PASO 2: Adjunta la foto donde ya aparece el código CUST-XXXX y finaliza el ticket QR
  const completarFotoPreRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCustodia("");

    if (!idCustodiaPaso1 || !codigoGeneradoPaso1) {
      setErrorCustodia("Primero genera el código de pre-registro.");
      return;
    }

    if (!fotoBase64Input) {
      setErrorCustodia(
        `Adjunta la foto del envío con el código ${codigoGeneradoPaso1} visible.`
      );
      return;
    }

    setGuardandoCustodia(true);
    const { data, error } = await supabase
      .from("custodias")
      .update({ foto_url: fotoBase64Input })
      .eq("id", idCustodiaPaso1)
      .select()
      .single();

    setGuardandoCustodia(false);

    if (error || !data) {
      setErrorCustodia(
        `No se pudo guardar la foto en Supabase: ${
          error?.message || "Error desconocido"
        }`
      );
      return;
    }

    const actualizada: EncomiendaCliente = mapearCustodiaDesdeDb(data);
    setEncomiendas((prev) =>
      prev.map((item) => (item.id === actualizada.id ? actualizada : item))
    );

    const codigoFinal = codigoGeneradoPaso1;
    setCustodiaSeleccionadaId(actualizada.id);
    setEstadoDraftDetalle(actualizada.estado);
    setUltimoCodigoCustodia(codigoFinal);
    setCodigoConsulta(codigoFinal);
    setTabModuloPublico("consultar");
    setModalNuevaCustodiaStaff(false);

    setIdCustodiaPaso1(null);
    setCodigoGeneradoPaso1("");
    setCompradorInput("");
    setContactoCompradorInput("");
    setFotoBase64Input("");
    setNombreFotoInput("");
    mostrarToast(`Ticket ${codigoFinal} listo con QR`);
  };

  const solicitarAlternarComisionPagada = (id: number) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    setAvisoEstadoCustodia("");
    const actual = encomiendas.find((e) => e.id === id);
    if (!actual) return;

    const nuevoValor = !actual.comisionPagada;
    const accionTexto = nuevoValor
      ? `Marcar comisión como PAGADA en ${
          actual.codigo
        } (S/. ${actual.comisionServicio.toFixed(2)}) como ${
          cuentaActiva.usuario
        }`
      : `Marcar comisión como PENDIENTE en ${actual.codigo} como ${cuentaActiva.usuario}`;

    pedirConfirmacion(accionTexto, async () => {
      const { error } = await supabase
        .from("custodias")
        .update({
          comision_pagada: nuevoValor,
          gestionado_por: cuentaActiva.usuario,
        })
        .eq("id", id);

      if (error) {
        setAvisoEstadoCustodia(`Error al actualizar comisión: ${error.message}`);
        return;
      }

      setEncomiendas((prev) =>
        prev.map((enc) =>
          enc.id === id
            ? {
                ...enc,
                comisionPagada: nuevoValor,
                gestionadoPor: cuentaActiva.usuario,
              }
            : enc
        )
      );
      mostrarToast("Comisión actualizada");
    });
  };

  const solicitarActualizarEstadoCustodia = (
    id: number,
    nuevoEstado: EstadoCustodia,
    comisionInterna?: number
  ) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    setAvisoEstadoCustodia("");

    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo) return;

    const { textoLimpio } = analizarDetallePaquete(objetivo.detalleCarta);
    const comisionFinal =
      typeof comisionInterna === "number"
        ? Math.max(0, comisionInterna)
        : objetivo.comisionServicio;

    pedirConfirmacion(
      `Cambiar estado de ${objetivo.codigo} (${textoLimpio}) de "${objetivo.estado}" a "${nuevoEstado}"${
        nuevoEstado === "Entregado"
          ? ` con comisión interna S/. ${comisionFinal.toFixed(2)}`
          : ""
      } (${cuentaActiva.usuario})`,
      async () => {
        const updatePayload: Record<string, unknown> = {
          estado: nuevoEstado,
          gestionado_por: cuentaActiva.usuario,
        };
        if (nuevoEstado === "Entregado") {
          updatePayload.comision_servicio = comisionFinal;
          updatePayload.comision_pagada = true;
        }

        const { error } = await supabase
          .from("custodias")
          .update(updatePayload)
          .eq("id", id);

        if (error) {
          setAvisoEstadoCustodia(`Error al actualizar estado: ${error.message}`);
          return;
        }

        setEncomiendas((prev) =>
          prev.map((enc) =>
            enc.id === id
              ? {
                  ...enc,
                  estado: nuevoEstado,
                  gestionadoPor: cuentaActiva.usuario,
                  ...(nuevoEstado === "Entregado"
                    ? {
                        comisionServicio: comisionFinal,
                        comisionPagada: true,
                      }
                    : {}),
                }
              : enc
          )
        );
        if (custodiaSeleccionadaId === id) {
          setEstadoDraftDetalle(nuevoEstado);
        }
        setModalDetalleCustodiaId(null);
        mostrarToast(`Estado: ${nuevoEstado}`);
      }
    );
  };

  const toggleSeleccionCustodia = (id: number) => {
    setIdsSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cambiarEstadoMasivo = (nuevoEstado: EstadoCustodia) => {
    if (!puedeVerStaff || !cuentaActiva || idsSeleccionados.length === 0) return;
    const cantidad = idsSeleccionados.length;
    const objetivos = [...idsSeleccionados];

    pedirConfirmacion(
      `Cambiar ${cantidad} paquete(s) seleccionado(s) a "${nuevoEstado}" (${cuentaActiva.usuario})`,
      async () => {
        const updatePayload: Record<string, unknown> = {
          estado: nuevoEstado,
          gestionado_por: cuentaActiva.usuario,
        };
        if (nuevoEstado === "Entregado") {
          updatePayload.comision_pagada = true;
        }

        const { error } = await supabase
          .from("custodias")
          .update(updatePayload)
          .in("id", objetivos);

        if (error) {
          setAvisoEstadoCustodia(`Error en actualización masiva: ${error.message}`);
          return;
        }

        setEncomiendas((prev) =>
          prev.map((enc) =>
            objetivos.includes(enc.id)
              ? {
                  ...enc,
                  estado: nuevoEstado,
                  gestionadoPor: cuentaActiva.usuario,
                  ...(nuevoEstado === "Entregado"
                    ? { comisionPagada: true }
                    : {}),
                }
              : enc
          )
        );
        setIdsSeleccionados([]);
        mostrarToast(`${cantidad} paquete(s) a ${nuevoEstado}`);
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
        const { error } = await supabase
          .from("custodias")
          .delete()
          .eq("id", id);
        if (error) {
          setAvisoEstadoCustodia(`Error al anular registro: ${error.message}`);
          return;
        }
        const restantes = encomiendas.filter((enc) => enc.id !== id);
        setEncomiendas(restantes);
        setIdsSeleccionados((prev) => prev.filter((item) => item !== id));
        if (custodiaSeleccionadaId === id) {
          const siguiente = restantes[0] || null;
          setCustodiaSeleccionadaId(siguiente ? siguiente.id : null);
          setEstadoDraftDetalle(siguiente ? siguiente.estado : "Pre-registrado");
        }
        mostrarToast(`Registro ${objetivo.codigo} anulado`);
      }
    );
  };

  const editarBorradorCarta = (
    id: number,
    campo: "precio" | "miraflores" | "lince" | "condicion",
    valor: number | CondicionCarta
  ) => {
    const valorFinal =
      campo === "condicion"
        ? (valor as CondicionCarta)
        : Math.max(0, Number(valor) || 0);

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

    if (id < 0) {
      setErrorAdminCarta(
        "Las cartas demo son de solo lectura y no se guardan en Supabase."
      );
      return;
    }

    pedirConfirmacion(
      `Guardar cambios en "${original.nombre}": Precio S/. ${borrador.precio.toFixed(
        2
      )}, Miraflores: ${borrador.miraflores}, Lince: ${borrador.lince}, Estado: ${
        borrador.condicion
      }`,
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
          setErrorAdminCarta(
            `Error guardando cambio en catálogo: ${error.message}`
          );
          return;
        }

        setCartas((prev) =>
          prev.map((c) => (c.id === id ? { ...borrador } : c))
        );
        setAvisoAdminCarta(`Cambios guardados en ${original.nombre}.`);
        mostrarToast("Carta actualizada");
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

    const codigoCorto = nuevaJuego === "Pokémon" ? "PKM" : "MTG";
    const payload = {
      nombre: nuevaNombre.trim(),
      juego: nuevaJuego,
      expansion: nuevaExpansion.trim(),
      rareza: nuevaRareza.trim() || "Rare",
      idioma: nuevaIdioma.trim() || "Inglés",
      condicion: nuevaCondicion,
      precio: Math.max(0, Number(nuevaPrecio) || 0),
      miraflores: Math.max(0, Number(nuevaMiraflores) || 0),
      lince: Math.max(0, Number(nuevaLince) || 0),
      imagen: codigoCorto,
    };

    pedirConfirmacion(
      `Agregar nueva carta "${payload.nombre}" (${
        payload.juego
      }) a S/. ${payload.precio.toFixed(2)}`,
      async () => {
        const { data, error } = await supabase
          .from("cartas")
          .insert([payload])
          .select()
          .single();
        if (error || !data) {
          setErrorAdminCarta(
            `Error al añadir carta: ${error?.message || "Error desconocido"}`
          );
          return;
        }

        const nuevaCarta: Carta = {
          ...data,
          precio: Number(data.precio),
          miraflores: Number(data.miraflores),
          lince: Number(data.lince),
        };

        setCartas((prev) => [...prev, nuevaCarta]);
        setBorradoresCartas((prev) => ({
          ...prev,
          [nuevaCarta.id]: nuevaCarta,
        }));
        setNuevaNombre("");
        setNuevaExpansion("");
        setNuevaPrecio(50);
        setNuevaMiraflores(1);
        setNuevaLince(1);
        setAvisoAdminCarta(`Carta "${nuevaCarta.nombre}" añadida al catálogo.`);
        mostrarToast("Carta añadida");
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

  const trasladosPendientes = encomiendas.filter(
    (e) =>
      e.estado === "Recepcionado en origen" || e.estado === "En tránsito"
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

  const custodiasActivasCliente = historialCliente.filter(
    (e) => e.estado !== "Entregado"
  );
  const custodiasListasCliente = historialCliente.filter(
    (e) => e.estado === "Listo para recoger"
  );
  const custodiasEntregadasCliente = historialCliente.filter(
    (e) => e.estado === "Entregado"
  );

  const historialClienteFiltrado = historialCliente.filter((e) => {
    if (filtroCustodiasCliente === "activas") return e.estado !== "Entregado";
    if (filtroCustodiasCliente === "listas")
      return e.estado === "Listo para recoger";
    if (filtroCustodiasCliente === "entregadas")
      return e.estado === "Entregado";
    return true;
  });

  const codigoIdCliente = usuarioCliente
    ? `ITC-${usuarioCliente.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`
    : "";

  const encomiendasFiltradas = encomiendas.filter((enc) => {
    const texto = busquedaCustodia.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      enc.codigo.toLowerCase().includes(texto) ||
      enc.detalleCarta.toLowerCase().includes(texto) ||
      enc.vendedor.toLowerCase().includes(texto) ||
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

  const todosVisiblesSeleccionados =
    listaCustodiasPanel.length > 0 &&
    listaCustodiasPanel.every((enc) => idsSeleccionados.includes(enc.id));

  const toggleSeleccionTodosVisibles = () => {
    if (todosVisiblesSeleccionados) {
      const idsVisibles = new Set(listaCustodiasPanel.map((e) => e.id));
      setIdsSeleccionados((prev) => prev.filter((id) => !idsVisibles.has(id)));
    } else {
      const fusion = new Set([
        ...idsSeleccionados,
        ...listaCustodiasPanel.map((e) => e.id),
      ]);
      setIdsSeleccionados(Array.from(fusion));
    }
  };

  const custodiaSeleccionada =
    encomiendas.find((e) => e.id === custodiaSeleccionadaId) ||
    encomiendasFiltradas[0] ||
    encomiendas[0] ||
    null;

  const seleccionarCustodiaParaPanel = (enc: EncomiendaCliente) => {
    setCustodiaSeleccionadaId(enc.id);
    setEstadoDraftDetalle(enc.estado);
    setComisionModalInput(enc.comisionServicio || 5);
  };

  const abrirModalRapidoCustodia = (enc: EncomiendaCliente) => {
    seleccionarCustodiaParaPanel(enc);
    setModalDetalleCustodiaId(enc.id);
  };

  const exportarCsvSemanal = () => {
    const encabezados = [
      "Codigo",
      "Fecha",
      "Detalle Declarado",
      "Quien Deja",
      "Comprador",
      "Contacto Comprador",
      "Sede Origen",
      "Sede Destino",
      "Comision (S/.)",
      "Comision Pagada",
      "Gestionado Por",
      "Estado",
    ];
    const filas = custodiasSemana.map((e) => [
      e.codigo,
      new Date(e.fechaRegistro).toLocaleDateString("es-PE"),
      `"${e.detalleCarta.replace(/"/g, '""')}"`,
      `"${e.vendedor.replace(/"/g, '""')}"`,
      `"${e.comprador.replace(/"/g, '""')}"`,
      e.contactoComprador,
      e.origen,
      e.destino,
      e.comisionServicio.toFixed(2),
      e.comisionPagada ? "Si" : "No",
      e.gestionadoPor || "-",
      e.estado,
    ]);
    const csvContenido = [
      encabezados.join(","),
      ...filas.map((f) => f.join(",")),
    ].join("\n");
    const blob = new Blob([csvContenido], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `inti-tech-custodia-semanal.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
    mostrarToast("CSV descargado");
  };

  const consultaLimpia = codigoConsulta.trim().toUpperCase();
  const custodiaMatch = encomiendas.find(
    (e) => e.codigo.toUpperCase() === consultaLimpia
  );
  const indiceEstadoActual = custodiaMatch
    ? (ESTADOS_CUSTODIA as string[]).indexOf(custodiaMatch.estado)
    : -1;
  const infoPaqueteSeguimiento = custodiaMatch
    ? analizarDetallePaquete(custodiaMatch.detalleCarta)
    : null;
  const detalleSeleccionadoInfo = custodiaSeleccionada
    ? analizarDetallePaquete(custodiaSeleccionada.detalleCarta)
    : null;

  const badgeEstadoTabla = (estado: EstadoCustodia) => {
    if (estado === "Recepcionado en origen" || estado === "En tránsito") {
      return "bg-[#152d22] text-[#4ade80] border-[#22543d]";
    }
    if (estado === "Listo para recoger") {
      return "bg-[#2e2412] text-[#fbbf24] border-[#6b4f18]";
    }
    if (estado === "Entregado") {
      return "bg-[#1f2229] text-[#9ca3af] border-[#323642]";
    }
    return "bg-[#262116] text-[#e5b54f] border-[#5c471b]";
  };

  const videoDestacadoHero =
    torneosNoticias.find((t) => Boolean(t.tiktokUrl)) || torneosNoticias[0];
  const publicacionFacebookActiva = torneosNoticias.find((t) =>
    Boolean(t.facebookEmbed)
  );
  const facebookEmbedParaInicio =
    publicacionFacebookActiva?.facebookEmbed || FACEBOOK_POST_DESTACADO_SRC;

  const torneosFiltradosArena = torneosNoticias.filter((t) =>
    filtroJuegoArena === "todos"
      ? true
      : t.juego.toLowerCase().includes(filtroJuegoArena.toLowerCase())
  );

  const enPanelInterno =
    puedeVerStaff && cuentaActiva && vistaPublica === "panel";

  const renderAccesoClienteBox = (bgInputClass: string) => {
    if (usuarioCliente) {
      return (
        <div
          className={`${bgInputClass} border border-[#2a2e38] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4ade80] block">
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
              className="px-3 py-1.5 rounded-md bg-[#1a1c22] border border-[#2e323c] text-[#9ca3af] hover:text-white font-semibold"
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
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#d4a23c] block mb-1">
            Acceso de Cliente
          </span>
          <p className="text-[#d1d5db] leading-relaxed">
            Conecta tu cuenta para enlazar paquetes a tu WhatsApp, o continúa
            como invitado.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={cargandoAuthCliente}
            onClick={iniciarSesionGoogleCliente}
            className="w-full py-2.5 px-4 rounded-md bg-white text-[#121316] hover:bg-[#e5e7eb] font-bold transition"
          >
            {cargandoAuthCliente ? "Conectando..." : "Continuar con Google"}
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setModoAccesoCliente("correo");
                setErrorAuthCliente("");
                setAvisoAuthCliente("");
              }}
              className={`py-2.5 px-3.5 rounded-md border font-bold transition ${
                modoAccesoCliente === "correo"
                  ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                  : "bg-[#121316] border-[#2e323c] text-[#d1d5db] hover:text-white"
              }`}
            >
              Correo y contraseña
            </button>

            <button
              type="button"
              onClick={() => {
                setModoAccesoCliente("invitado");
                setErrorAuthCliente("");
                setAvisoAuthCliente(
                  "Modo invitado activo: se generará tu código QR sin cuenta."
                );
              }}
              className={`py-2.5 px-3.5 rounded-md border font-bold transition ${
                modoAccesoCliente === "invitado"
                  ? "bg-[#1a1e28] border-[#4b5563] text-[#e5e7eb]"
                  : "bg-[#121316] border-[#2e323c] text-[#9ca3af] hover:text-white"
              }`}
            >
              Invitado
            </button>
          </div>
        </div>

        {modoAccesoCliente === "correo" && (
          <div className="pt-3 border-t border-[#262932] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setModoAuthCorreo("login");
                  setErrorAuthCliente("");
                }}
                className={`py-2 px-3 rounded-md text-xs font-bold border transition ${
                  modoAuthCorreo === "login"
                    ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                    : "bg-[#0e1014] border-[#2e323c] text-[#9ca3af] hover:text-white"
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setModoAuthCorreo("registro");
                  setErrorAuthCliente("");
                }}
                className={`py-2 px-3 rounded-md text-xs font-bold border transition ${
                  modoAuthCorreo === "registro"
                    ? "bg-[#d4a23c] border-[#e5b54f] text-[#121316]"
                    : "bg-[#1a1812] border-[#d4a23c]/60 text-[#f3d078] hover:bg-[#252219]"
                }`}
              >
                Crear cuenta
              </button>
            </div>

            <form onSubmit={enviarAuthCorreoCliente} className="space-y-2.5">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                value={correoClienteInput}
                onChange={(e) => setCorreoClienteInput(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white"
              />
              <input
                type="password"
                placeholder="Contraseña (mín. 6)"
                value={claveClienteInput}
                onChange={(e) => setClaveClienteInput(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white"
              />
              {modoAuthCorreo === "registro" && (
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp (9 dígitos, ej. 989826899)"
                  value={whatsappRegistroInput}
                  onChange={(e) => setWhatsappRegistroInput(e.target.value)}
                  className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded-md px-3.5 py-2.5 text-white"
                />
              )}
              <button
                type="submit"
                disabled={cargandoAuthCliente}
                className="w-full bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold rounded-md px-4 py-2.5 transition"
              >
                {modoAuthCorreo === "login" ? "Entrar" : "Registrar"}
              </button>
            </form>
          </div>
        )}

        {errorAuthCliente && (
          <p className="text-red-400 text-[11px]">{errorAuthCliente}</p>
        )}
        {avisoAuthCliente && (
          <p className="text-[#4ade80] text-[11px]">{avisoAuthCliente}</p>
        )}
      </div>
    );
  };

  const renderFormularioCustodiaDosPasos = (
    bgInputClass: string,
    enModal = false
  ) => {
    const spanFull = enModal ? "sm:col-span-2" : "md:col-span-2";
    const gridCols = enModal
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2";

    if (!codigoGeneradoPaso1) {
      return (
        <div className="space-y-3 pt-2 border-t border-[#26251e]">
          {!enModal && !cuentaActiva && renderAccesoClienteBox(bgInputClass)}

          <form
            onSubmit={generarCodigoPreRegistro}
            className={`grid ${gridCols} gap-3 text-xs`}
          >
            <div
              className={`${spanFull} bg-[#181611] border border-[#3a3220] rounded-md px-3.5 py-2.5 text-[11px] text-[#e5d3a3]`}
            >
              <strong>Paso 1 de 2:</strong> Indica quién recoge el paquete para
              obtener tu código{" "}
              <span className="font-mono font-bold">CUST-XXXX</span>.
            </div>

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

            <div>
              <label className="block text-[11px] text-[#9ca3af] mb-1">
                Sede donde la dejas (Origen)
              </label>
              <select
                value={origenCustodia}
                onChange={(e) =>
                  setOrigenCustodia(e.target.value as "Miraflores" | "Lince")
                }
                className={`w-full ${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
              >
                <option value="Miraflores">Sede Miraflores</option>
                <option value="Lince">Sede Lince</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#9ca3af] mb-1">
                Sede donde la recogen (Destino)
              </label>
              <select
                value={destinoCustodia}
                onChange={(e) =>
                  setDestinoCustodia(e.target.value as "Miraflores" | "Lince")
                }
                className={`w-full ${bgInputClass} border border-[#2e323c] rounded-md px-3.5 py-2.5 text-white`}
              >
                <option value="Miraflores">Sede Miraflores</option>
                <option value="Lince">Sede Lince</option>
              </select>
            </div>

            {errorCustodia && (
              <p className={`${spanFull} text-red-400 text-xs`}>
                {errorCustodia}
              </p>
            )}

            <div className={`${spanFull} flex justify-end pt-1`}>
              <button
                type="submit"
                disabled={guardandoCustodia}
                className="px-5 py-2.5 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold text-xs transition"
              >
                {guardandoCustodia
                  ? "Generando código..."
                  : "Paso 1: Obtener Código"}
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <form
        onSubmit={completarFotoPreRegistro}
        className="space-y-4 pt-3 border-t border-[#26251e] text-xs"
      >
        <div className="bg-[#161410] border border-[#d4a23c]/70 rounded-lg p-5 text-center space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#e5b54f] block">
            Paso 2 de 2 • Código Asignado
          </span>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="text-2xl font-mono font-black text-white tracking-wider bg-[#0e1014] px-4 py-1.5 rounded-md border border-[#d4a23c]/50 tabular-nums">
              {codigoGeneradoPaso1}
            </span>
            <button
              type="button"
              onClick={() => copiarTexto(codigoGeneradoPaso1, "Código")}
              className="px-3 py-1.5 rounded-md bg-[#252219] border border-[#d4a23c]/40 text-[#e5b54f] font-bold text-[11px]"
            >
              Copiar
            </button>
          </div>
          <p className="text-xs text-[#d1d5db] max-w-xl mx-auto pt-1">
            Escribe{" "}
            <strong className="text-[#f3d078] font-mono">
              {codigoGeneradoPaso1}
            </strong>{" "}
            en una etiqueta junto al paquete y adjunta una foto clara.
          </p>
        </div>

        <div
          className={`${bgInputClass} border border-[#2e323c] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
          <label className="text-xs text-[#e5b54f] font-semibold cursor-pointer space-y-1.5">
            <span className="block">
              Foto con{" "}
              <span className="font-mono underline">
                {codigoGeneradoPaso1}
              </span>
              :
            </span>
            <input
              type="file"
              accept="image/*"
              required
              onChange={manejarSeleccionFoto}
              className="text-[11px] text-[#e5b54f]"
            />
            {nombreFotoInput && (
              <span className="block text-[#4ade80] text-[11px]">
                Cargada: {nombreFotoInput}
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={guardandoCustodia}
            className="px-5 py-2.5 rounded-md bg-[#1f7a4c] hover:bg-[#25945c] text-white font-bold text-xs transition shrink-0"
          >
            {guardandoCustodia ? "Guardando..." : "Finalizar Ticket QR"}
          </button>
        </div>

        {errorCustodia && (
          <p className="text-red-400 text-xs">{errorCustodia}</p>
        )}
      </form>
    );
  };

  const custodiaModalRapido = modalDetalleCustodiaId
    ? encomiendas.find((e) => e.id === modalDetalleCustodiaId) || null
    : null;

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#e8eef5] font-sans flex flex-col pb-16 md:pb-0">
      {enPanelInterno && cuentaActiva ? (
        <>
          <header className="bg-[#14161b] border-b border-[#262932] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-6 flex-wrap justify-center">
                <EmblemaIntiTech compact />

                <nav className="flex items-center gap-4 text-xs sm:text-sm font-medium text-[#a3aab8]">
                  <button
                    type="button"
                    onClick={() => irVista("inicio")}
                    className="hover:text-[#e5b54f] transition"
                  >
                    Web Pública
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTabGestion("inventario");
                      sincronizarUrl("panel", tabMiCuenta, "inventario");
                    }}
                    className={`hover:text-[#e5b54f] transition ${
                      tabGestion === "inventario"
                        ? "text-[#e5b54f] font-bold"
                        : ""
                    }`}
                  >
                    Inventario
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTabGestion("torneos_admin");
                      sincronizarUrl("panel", tabMiCuenta, "torneos_admin");
                    }}
                    className={`hover:text-[#e5b54f] transition ${
                      tabGestion === "torneos_admin"
                        ? "text-[#e5b54f] font-bold"
                        : ""
                    }`}
                  >
                    Torneos
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTabGestion("custodias");
                      sincronizarUrl("panel", tabMiCuenta, "custodias");
                    }}
                    className={`transition ${
                      tabGestion === "custodias"
                        ? "text-[#e5b54f] font-bold"
                        : "hover:text-[#e5b54f]"
                    }`}
                  >
                    Custodias
                  </button>
                </nav>
              </div>

              <div className="flex items-center gap-3 bg-[#1c1f26] border border-[#2f333e] rounded-md px-3 py-1.5">
                {cuentaActiva.avatarUrl ? (
                  <img
                    src={cuentaActiva.avatarUrl}
                    alt={cuentaActiva.usuario}
                    className="w-8 h-8 rounded-md object-cover border border-[#d4a23c]/60 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-md bg-[#252219] border border-[#d4a23c]/40 flex items-center justify-center text-[#e5b54f] font-bold text-xs shrink-0">
                    {cuentaActiva.usuario.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="text-left text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-white">
                      {cuentaActiva.usuario}
                    </span>
                    <span className="text-[#9ca3af] text-[11px]">
                      {cuentaActiva.sede}
                    </span>
                    <button
                      type="button"
                      onClick={abrirModalPerfil}
                      className="text-[11px] text-[#e5b54f] hover:underline"
                    >
                      Perfil
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionStaff}
                      className="text-[#9ca3af] hover:text-white text-[11px]"
                    >
                      Salir
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-5">
            {errorDb && (
              <div className="p-3 rounded-md bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                {errorDb}
              </div>
            )}

            <div className="space-y-3">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-wide text-white uppercase">
                Panel de Gestión — Inti Tech
              </h1>

              <div className="flex items-center gap-1.5 flex-wrap border-b border-[#23262f] pb-3">
                {(
                  [
                    { id: "inventario", label: "Inventario" },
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
                    onClick={() => {
                      setTabGestion(t.id);
                      sincronizarUrl("panel", tabMiCuenta, t.id);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                      tabGestion === t.id
                        ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                        : "text-[#9ca3af] hover:text-white hover:bg-[#181a20]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {cargandoDb ? (
              <div className="text-center py-16 text-[#9ca3af] text-sm">
                Sincronizando datos con Supabase...
              </div>
            ) : (
              <>
                {(tabGestion === "custodias" || tabGestion === "traslados") && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-8 bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h2 className="text-sm sm:text-base font-bold text-white">
                          {tabGestion === "traslados"
                            ? "Traslados Activos"
                            : "Custodias (Miraflores & Lince)"}
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorCustodia("");
                            setCodigoGeneradoPaso1("");
                            setIdCustodiaPaso1(null);
                            setModalNuevaCustodiaStaff(true);
                          }}
                          className="px-3.5 py-2 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold text-xs transition shrink-0"
                        >
                          + Nueva Custodia
                        </button>
                      </div>

                      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          {(["Miraflores", "Lince"] as const).map((sede) => (
                            <button
                              key={sede}
                              type="button"
                              onClick={() =>
                                setFiltroSedeGestion(
                                  filtroSedeGestion === sede ? "todas" : sede
                                )
                              }
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition ${
                                filtroSedeGestion === sede
                                  ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                                  : "bg-[#0e1014] border-[#2a2e38] text-[#9ca3af] hover:text-white"
                              }`}
                            >
                              {sede}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 flex-1 max-w-md">
                          <input
                            type="text"
                            placeholder="Buscar cliente, ticket o código..."
                            value={busquedaCustodia}
                            onChange={(e) => setBusquedaCustodia(e.target.value)}
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-1.5 text-xs text-white"
                          />
                          <select
                            value={filtroEstadoCustodia}
                            onChange={(e) =>
                              setFiltroEstadoCustodia(e.target.value)
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-2.5 py-1.5 text-xs text-[#d1d5db]"
                          >
                            <option value="todos">Todos</option>
                            <option value="activas">Activas</option>
                            <option value="entregadas">Entregadas</option>
                          </select>
                        </div>
                      </div>

                      {idsSeleccionados.length > 0 && (
                        <div className="flex items-center justify-between flex-wrap gap-2 bg-[#252219] border border-[#d4a23c]/50 rounded-md px-3.5 py-2 text-xs">
                          <span className="font-bold text-[#e5b54f]">
                            {idsSeleccionados.length} seleccionado(s)
                          </span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => cambiarEstadoMasivo("En tránsito")}
                              className="px-3 py-1 rounded bg-[#152d22] border border-[#22543d] text-[#4ade80] font-bold"
                            >
                              Pasar a En tránsito
                            </button>
                            <button
                              type="button"
                              onClick={() => cambiarEstadoMasivo("Entregado")}
                              className="px-3 py-1 rounded bg-[#1f7a4c] text-white font-bold"
                            >
                              Pasar a Entregado
                            </button>
                            <button
                              type="button"
                              onClick={() => setIdsSeleccionados([])}
                              className="px-2 py-1 text-[#9ca3af] hover:text-white"
                            >
                              Limpiar
                            </button>
                          </div>
                        </div>
                      )}

                      {avisoEstadoCustodia && (
                        <div className="p-2.5 rounded-md bg-[#252219] border border-[#d4a23c]/50 text-[#f3d078] text-xs">
                          {avisoEstadoCustodia}
                        </div>
                      )}

                      <div className="overflow-x-auto border border-[#23262f] rounded-md">
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="bg-[#0e1014] text-[#9ca3af] border-b border-[#23262f]">
                            <tr>
                              <th className="px-2.5 py-2.5 w-8">
                                <input
                                  type="checkbox"
                                  checked={todosVisiblesSeleccionados}
                                  onChange={toggleSeleccionTodosVisibles}
                                  aria-label="Seleccionar todos"
                                />
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Ticket
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Cliente
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Detalle
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Fecha
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Ruta
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Foto
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Estado
                              </th>
                              <th className="px-3 py-2.5 font-semibold">
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1f222a]">
                            {listaCustodiasPanel.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={9}
                                  className="px-4 py-8 text-center text-[#6b7280]"
                                >
                                  No hay registros para este filtro.
                                </td>
                              </tr>
                            ) : (
                              listaCustodiasPanel.map((enc) => {
                                const { textoLimpio } = analizarDetallePaquete(
                                  enc.detalleCarta
                                );
                                const seleccionada =
                                  custodiaSeleccionada?.id === enc.id;

                                return (
                                  <tr
                                    key={enc.id}
                                    onClick={() =>
                                      seleccionarCustodiaParaPanel(enc)
                                    }
                                    className={`cursor-pointer transition ${
                                      seleccionada
                                        ? "bg-[#221f18]"
                                        : "hover:bg-[#1a1d24]"
                                    }`}
                                  >
                                    <td
                                      className="px-2.5 py-3"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={idsSeleccionados.includes(
                                          enc.id
                                        )}
                                        onChange={() =>
                                          toggleSeleccionCustodia(enc.id)
                                        }
                                        aria-label={`Seleccionar ${enc.codigo}`}
                                      />
                                    </td>
                                    <td
                                      className="px-3 py-3 font-mono font-bold text-[#e5b54f] whitespace-nowrap underline decoration-[#d4a23c]/50"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        abrirModalRapidoCustodia(enc);
                                      }}
                                    >
                                      #{enc.codigo}
                                    </td>
                                    <td className="px-3 py-3">
                                      <div className="font-semibold text-white">
                                        {enc.comprador}
                                      </div>
                                      <div className="text-[11px] text-[#9ca3af]">
                                        {enc.contactoComprador}
                                      </div>
                                    </td>
                                    <td className="px-3 py-3 max-w-[170px] text-[#d1d5db]">
                                      <p className="line-clamp-2">
                                        {textoLimpio}
                                      </p>
                                      {enc.gestionadoPor && (
                                        <span className="block text-[10px] text-[#d4a23c] mt-0.5">
                                          {enc.gestionadoPor}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-[#9ca3af]">
                                      {new Date(
                                        enc.fechaRegistro
                                      ).toLocaleDateString("es-PE")}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-[#e5e7eb]">
                                      <div>{enc.origen}</div>
                                      <div className="text-[10px] text-[#9ca3af]">
                                        → {enc.destino}
                                      </div>
                                    </td>
                                    <td
                                      className="px-3 py-3"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {enc.fotoUrl ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setFotoModalUrl(enc.fotoUrl || null)
                                          }
                                          className="block"
                                        >
                                          <img
                                            src={enc.fotoUrl}
                                            alt={enc.codigo}
                                            className="w-10 h-11 object-cover rounded border border-[#2f333e]"
                                          />
                                        </button>
                                      ) : (
                                        <div className="w-10 h-11 rounded bg-[#0e1014] border border-[#262932] flex items-center justify-center text-[10px] text-[#6b7280]">
                                          —
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap">
                                      <span
                                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${badgeEstadoTabla(
                                          enc.estado
                                        )}`}
                                      >
                                        {enc.estado}
                                      </span>
                                    </td>
                                    <td
                                      className="px-3 py-3 whitespace-nowrap text-[11px]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <div className="flex flex-col gap-0.5 text-[#9ca3af]">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            abrirModalRapidoCustodia(enc)
                                          }
                                          className="text-left text-[#e5b54f] hover:underline"
                                        >
                                          Gestionar
                                        </button>
                                        {puedeVerAdmin && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              solicitarEliminarCustodiaAdmin(
                                                enc.id
                                              )
                                            }
                                            className="text-left text-red-400/80 hover:text-red-300"
                                          >
                                            Anular
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <aside className="xl:col-span-4 bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4 xl:sticky xl:top-20">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-extrabold tracking-wider text-white uppercase">
                          Detalle de Custodia
                        </h3>
                        {custodiaSeleccionada && (
                          <span className="text-xs font-mono font-bold text-[#e5b54f]">
                            #{custodiaSeleccionada.codigo}
                          </span>
                        )}
                      </div>

                      {custodiaSeleccionada && detalleSeleccionadoInfo ? (
                        <>
                          <div className="bg-[#0e1014] border border-[#23262f] rounded-md p-4 flex flex-col items-center gap-2">
                            <div className="bg-white p-2 rounded">
                              <QRCodeSVG
                                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                  custodiaSeleccionada.codigo
                                )}`}
                                size={144}
                                bgColor="#ffffff"
                                fgColor="#000000"
                              />
                            </div>
                            <span className="text-[10px] font-mono text-[#9ca3af]">
                              QR: {custodiaSeleccionada.codigo}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs bg-[#0e1014] border border-[#23262f] rounded-md p-3">
                            <p className="font-bold text-white">
                              {detalleSeleccionadoInfo.textoLimpio}
                            </p>
                            <p className="text-[11px] text-[#9ca3af]">
                              Recoge: {custodiaSeleccionada.comprador} •{" "}
                              {custodiaSeleccionada.origen} →{" "}
                              {custodiaSeleccionada.destino}
                            </p>
                            <div className="flex items-center justify-between pt-1">
                              <span
                                className={`text-[10px] font-bold ${
                                  custodiaSeleccionada.comisionPagada
                                    ? "text-[#4ade80]"
                                    : "text-[#fbbf24]"
                                }`}
                              >
                                Comisión S/.{" "}
                                {custodiaSeleccionada.comisionServicio.toFixed(
                                  2
                                )}{" "}
                                (
                                {custodiaSeleccionada.comisionPagada
                                  ? "Pagada"
                                  : "Pendiente"}
                                )
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  solicitarAlternarComisionPagada(
                                    custodiaSeleccionada.id
                                  )
                                }
                                className="text-[10px] underline text-[#e5b54f]"
                              >
                                Cambiar
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs text-[#9ca3af] mb-1">
                              Estado:
                            </label>
                            <select
                              value={estadoDraftDetalle}
                              onChange={(e) =>
                                setEstadoDraftDetalle(
                                  e.target.value as EstadoCustodia
                                )
                              }
                              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                            >
                              {ESTADOS_CUSTODIA.map((est) => (
                                <option key={est} value={est}>
                                  {est}
                                </option>
                              ))}
                            </select>
                          </div>

                          {estadoDraftDetalle === "Entregado" && (
                            <div>
                              <label className="block text-xs text-[#e5b54f] mb-1">
                                Comisión interna (S/.):
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={comisionModalInput}
                                onChange={(e) =>
                                  setComisionModalInput(Number(e.target.value))
                                }
                                className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded-md px-3 py-2 text-xs text-white"
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                copiarTexto(
                                  `${origenAppUrl}/?pedido=${encodeURIComponent(
                                    custodiaSeleccionada.codigo
                                  )}`,
                                  "Enlace QR"
                                )
                              }
                              className="py-2 px-3 rounded-md bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold text-xs"
                            >
                              Copiar QR
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                solicitarActualizarEstadoCustodia(
                                  custodiaSeleccionada.id,
                                  estadoDraftDetalle !==
                                    custodiaSeleccionada.estado
                                    ? estadoDraftDetalle
                                    : "Entregado",
                                  comisionModalInput
                                )
                              }
                              className="py-2 px-3 rounded-md bg-[#1f7a4c] hover:bg-[#25945c] text-white font-bold text-xs"
                            >
                              {estadoDraftDetalle !== custodiaSeleccionada.estado
                                ? "Guardar Estado"
                                : "Entregar"}
                            </button>
                          </div>

                          {custodiaSeleccionada.contactoComprador &&
                            custodiaSeleccionada.contactoComprador !==
                              "No indicado" && (
                              <a
                                href={construirUrlWhatsapp(
                                  custodiaSeleccionada.contactoComprador,
                                  `Hola ${custodiaSeleccionada.comprador}, tu custodia #${custodiaSeleccionada.codigo} está en estado "${custodiaSeleccionada.estado}" en sede ${custodiaSeleccionada.destino}.`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full py-2 px-3 rounded-md bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-bold text-xs flex items-center justify-center"
                              >
                                Avisar por WhatsApp
                              </a>
                            )}
                        </>
                      ) : (
                        <p className="text-xs text-[#6b7280] py-8 text-center">
                          Selecciona una custodia.
                        </p>
                      )}
                    </aside>
                  </div>
                )}

                {tabGestion === "inventario" && (
                  <div className="space-y-5">
                    {puedeVerAdmin && (
                      <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5">
                        <h2 className="text-sm font-bold text-white mb-3">
                          Agregar Carta al Inventario
                        </h2>
                        <form
                          onSubmit={agregarCartaAdmin}
                          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end text-xs"
                        >
                          <input
                            type="text"
                            placeholder="Nombre de la carta"
                            value={nuevaNombre}
                            onChange={(e) => setNuevaNombre(e.target.value)}
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <select
                            value={nuevaJuego}
                            onChange={(e) =>
                              setNuevaJuego(
                                e.target.value as "Pokémon" | "Magic"
                              )
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          >
                            <option value="Magic">Magic</option>
                            <option value="Pokémon">Pokémon</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Expansión"
                            value={nuevaExpansion}
                            onChange={(e) => setNuevaExpansion(e.target.value)}
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <select
                            value={nuevaCondicion}
                            onChange={(e) =>
                              setNuevaCondicion(
                                e.target.value as CondicionCarta
                              )
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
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
                            value={nuevaPrecio}
                            onChange={(e) =>
                              setNuevaPrecio(Number(e.target.value))
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <input
                            type="number"
                            min={0}
                            value={nuevaMiraflores}
                            onChange={(e) =>
                              setNuevaMiraflores(Number(e.target.value))
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <input
                            type="number"
                            min={0}
                            value={nuevaLince}
                            onChange={(e) =>
                              setNuevaLince(Number(e.target.value))
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <button
                            type="submit"
                            className="bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold py-2 px-4 rounded-md"
                          >
                            + Añadir
                          </button>
                        </form>
                        {errorAdminCarta && (
                          <p className="text-red-400 text-xs mt-2">
                            {errorAdminCarta}
                          </p>
                        )}
                        {avisoAdminCarta && (
                          <p className="text-[#4ade80] text-xs mt-2">
                            {avisoAdminCarta}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5">
                      <h2 className="text-sm font-bold text-white mb-3">
                        Stock por Sede
                      </h2>
                      <div className="overflow-x-auto border border-[#23262f] rounded-md">
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="bg-[#0e1014] text-[#9ca3af] border-b border-[#23262f]">
                            <tr>
                              <th className="p-3">Carta</th>
                              <th className="p-3">Juego</th>
                              <th className="p-3">Condición</th>
                              <th className="p-3">Precio</th>
                              <th className="p-3 text-center">Miraflores</th>
                              <th className="p-3 text-center">Lince</th>
                              <th className="p-3 text-center">Total</th>
                              {puedeVerAdmin && (
                                <th className="p-3 text-center">Acción</th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1f222a]">
                            {cartas.map((c) => {
                              const borrador = borradoresCartas[c.id] || c;
                              const esDemo = c.id < 0;
                              const hayCambios =
                                !esDemo &&
                                (borrador.precio !== c.precio ||
                                  borrador.miraflores !== c.miraflores ||
                                  borrador.lince !== c.lince ||
                                  borrador.condicion !== c.condicion);
                              return (
                                <tr key={c.id}>
                                  <td className="p-3 font-semibold text-white">
                                    {c.nombre}
                                    {esDemo && (
                                      <span className="ml-2 text-[10px] text-[#9ca3af]">
                                        (Demo)
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-3 text-[#d1d5db]">
                                    {c.juego}
                                  </td>
                                  <td className="p-3">
                                    {puedeVerAdmin && !esDemo ? (
                                      <select
                                        value={borrador.condicion}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "condicion",
                                            e.target.value as CondicionCarta
                                          )
                                        }
                                        className="bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-white"
                                      >
                                        {CONDICIONES_ES.map((cond) => (
                                          <option key={cond} value={cond}>
                                            {cond}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      borrador.condicion
                                    )}
                                  </td>
                                  <td className="p-3 font-bold text-[#e5b54f]">
                                    {puedeVerAdmin && !esDemo ? (
                                      <input
                                        type="number"
                                        min={0}
                                        step="0.5"
                                        value={borrador.precio}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "precio",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-24 bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-[#e5b54f]"
                                      />
                                    ) : (
                                      `S/. ${borrador.precio.toFixed(2)}`
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    {puedeVerAdmin && !esDemo ? (
                                      <input
                                        type="number"
                                        min={0}
                                        value={borrador.miraflores}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "miraflores",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-16 bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-center text-white"
                                      />
                                    ) : (
                                      borrador.miraflores
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    {puedeVerAdmin && !esDemo ? (
                                      <input
                                        type="number"
                                        min={0}
                                        value={borrador.lince}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "lince",
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-16 bg-[#0e1014] border border-[#2a2e38] rounded px-2 py-1 text-center text-white"
                                      />
                                    ) : (
                                      borrador.lince
                                    )}
                                  </td>
                                  <td className="p-3 text-center font-bold text-[#e5b54f]">
                                    {borrador.miraflores + borrador.lince}
                                  </td>
                                  {puedeVerAdmin && (
                                    <td className="p-3 text-center">
                                      <button
                                        type="button"
                                        disabled={!hayCambios}
                                        onClick={() =>
                                          solicitarGuardarFilaCartaAdmin(c.id)
                                        }
                                        className={`px-3 py-1 rounded text-xs font-bold ${
                                          hayCambios
                                            ? "bg-[#d4a23c] text-[#121316]"
                                            : "bg-[#0e1014] text-[#4b5563] cursor-not-allowed"
                                        }`}
                                      >
                                        {esDemo ? "Solo demo" : "Guardar"}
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
                  </div>
                )}

                {tabGestion === "torneos_admin" && (
                  <div className="space-y-5">
                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                      <h2 className="text-sm font-bold text-white">
                        Publicar Torneo o Clip
                      </h2>
                      <form
                        onSubmit={publicarTorneoRedes}
                        className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
                      >
                        <input
                          type="text"
                          placeholder="Título"
                          value={torneoTituloInput}
                          onChange={(e) => setTorneoTituloInput(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Día y hora"
                          value={torneoFechaInput}
                          onChange={(e) => setTorneoFechaInput(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={torneoSedeInput}
                            onChange={(e) =>
                              setTorneoSedeInput(
                                e.target.value as
                                  | "Miraflores"
                                  | "Lince"
                                  | "Ambas"
                              )
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-2.5 py-2 text-white"
                          >
                            <option value="Miraflores">Miraflores</option>
                            <option value="Lince">Lince</option>
                            <option value="Ambas">Ambas</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Juego"
                            value={torneoJuegoInput}
                            onChange={(e) =>
                              setTorneoJuegoInput(e.target.value)
                            }
                            className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-2.5 py-2 text-white"
                          />
                        </div>
                        <input
                          type="url"
                          placeholder="URL TikTok (opcional)"
                          value={torneoTiktokInput}
                          onChange={(e) => setTorneoTiktokInput(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white md:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="URL o <iframe> Facebook (opcional)"
                          value={torneoFacebookInput}
                          onChange={(e) =>
                            setTorneoFacebookInput(e.target.value)
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white md:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="Descripción"
                          value={torneoDescInput}
                          onChange={(e) => setTorneoDescInput(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white md:col-span-2"
                        />
                        <button
                          type="submit"
                          className="bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold rounded-md px-4 py-2"
                        >
                          Publicar
                        </button>
                      </form>
                      {errorTorneoAdmin && (
                        <p className="text-red-400 text-xs">
                          {errorTorneoAdmin}
                        </p>
                      )}
                      {avisoTorneoAdmin && (
                        <p className="text-[#4ade80] text-xs">
                          {avisoTorneoAdmin}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {torneosNoticias.map((t) => (
                        <div
                          key={t.id}
                          className="bg-[#14161b] border border-[#262932] rounded-lg p-4 flex justify-between items-start gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-[#e5b54f]">
                              {t.fechaEvento} • {t.sede}
                            </span>
                            <h4 className="text-sm font-bold text-white">
                              {t.titulo}
                            </h4>
                            <p className="text-[#9ca3af]">{t.descripcion}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => eliminarTorneoRedes(t.id)}
                            className="px-2.5 py-1 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[11px]"
                          >
                            Eliminar
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tabGestion === "reportes" && (
                  <div className="bg-[#14161b] border border-[#262932] rounded-lg p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <h2 className="text-sm font-bold text-white">
                        Reportes Operativos
                      </h2>
                      <button
                        type="button"
                        onClick={exportarCsvSemanal}
                        className="px-4 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs"
                      >
                        Exportar CSV (7 días)
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                      <div className="bg-[#0e1014] border border-[#23262f] rounded-md p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Valor Inventario
                        </span>
                        <span className="text-2xl font-extrabold text-[#e5b54f] mt-1 block">
                          S/. {valorTotalInventario.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-[#0e1014] border border-[#23262f] rounded-md p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Comisiones Cobradas
                        </span>
                        <span className="text-2xl font-extrabold text-[#4ade80] mt-1 block">
                          S/. {comisionesTotalesPagadas.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-[#0e1014] border border-[#23262f] rounded-md p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Custodias (7 días)
                        </span>
                        <span className="text-2xl font-extrabold text-white mt-1 block">
                          {custodiasSemana.length}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {tabGestion === "cuentas" && puedeVerAdmin && (
                  <div className="space-y-5">
                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                      <h2 className="text-sm font-bold text-white">
                        Nueva Cuenta Staff
                      </h2>
                      <form
                        onSubmit={crearCuentaDesdeAdmin}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs"
                      >
                        <input
                          type="text"
                          placeholder="Usuario"
                          value={nuevoUsuarioStaff}
                          onChange={(e) => setNuevoUsuarioStaff(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Nombre"
                          value={nuevoNombreStaff}
                          onChange={(e) => setNuevoNombreStaff(e.target.value)}
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Contraseña"
                          value={nuevoPasswordStaff}
                          onChange={(e) =>
                            setNuevoPasswordStaff(e.target.value)
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        />
                        <select
                          value={nuevoRolStaff}
                          onChange={(e) =>
                            setNuevoRolStaff(
                              e.target.value as "trabajador" | "admin"
                            )
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        >
                          <option value="trabajador">Trabajador</option>
                          <option value="admin">Admin</option>
                        </select>
                        <select
                          value={nuevaSedeStaff}
                          onChange={(e) =>
                            setNuevaSedeStaff(
                              e.target.value as "Miraflores" | "Lince"
                            )
                          }
                          className="bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                        >
                          <option value="Miraflores">Miraflores</option>
                          <option value="Lince">Lince</option>
                        </select>
                        <button
                          type="submit"
                          className="bg-[#d4a23c] text-[#121316] font-bold rounded-md px-4 py-2"
                        >
                          Crear
                        </button>
                      </form>
                      {errorCuentaAdmin && (
                        <p className="text-red-400 text-xs">
                          {errorCuentaAdmin}
                        </p>
                      )}
                      {avisoCuentaAdmin && (
                        <p className="text-[#4ade80] text-xs">
                          {avisoCuentaAdmin}
                        </p>
                      )}
                    </div>

                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0e1014] text-[#9ca3af]">
                          <tr>
                            <th className="p-3">Usuario</th>
                            <th className="p-3">Rol</th>
                            <th className="p-3">Sede</th>
                            <th className="p-3">Estado</th>
                            <th className="p-3">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1f222a]">
                          {cuentasStaff.map((acc) => (
                            <tr key={acc.id}>
                              <td className="p-3 font-mono font-bold text-[#e5b54f]">
                                {acc.usuario}
                              </td>
                              <td className="p-3 uppercase text-[11px]">
                                {acc.rol}
                              </td>
                              <td className="p-3">{acc.sede}</td>
                              <td className="p-3">
                                {acc.activo ? "ACTIVA" : "SUSPENDIDA"}
                              </td>
                              <td className="p-3 flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nueva = window.prompt(
                                      `Nueva clave para ${acc.usuario}:`,
                                      acc.password
                                    );
                                    if (nueva?.trim()) {
                                      cambiarClaveCuentaAdmin(
                                        acc.id,
                                        nueva.trim()
                                      );
                                    }
                                  }}
                                  className="px-2 py-1 rounded bg-[#252219] text-[#e5b54f] text-[11px]"
                                >
                                  Clave
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    alternarEstadoCuentaAdmin(acc.id)
                                  }
                                  className="px-2 py-1 rounded bg-[#0e1014] border border-[#2a2e38] text-[#9ca3af] text-[11px]"
                                >
                                  {acc.activo ? "Suspender" : "Activar"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
                    className={`transition ${
                      vistaPublica === item.id
                        ? "text-[#e5b54f] font-bold"
                        : "hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                {usuarioCliente && !cuentaActiva && (
                  <button
                    type="button"
                    onClick={() => abrirMiCuenta("resumen")}
                    className={`transition ${
                      vistaPublica === "mi_cuenta"
                        ? "text-[#4ade80] font-bold"
                        : "text-[#4ade80]/90 hover:text-[#4ade80]"
                    }`}
                  >
                    Mi Cuenta
                  </button>
                )}
              </nav>

              <div className="flex items-center gap-2 flex-wrap">
                {puedeVerStaff && cuentaActiva ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => irVista("panel")}
                      className="px-3.5 py-1.5 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold text-xs transition"
                    >
                      Panel ({cuentaActiva.usuario})
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionStaff}
                      className="px-2.5 py-1.5 rounded-md bg-[#14161b] border border-[#2a2e38] text-[#9ca3af] hover:text-white text-xs"
                    >
                      Salir
                    </button>
                  </div>
                ) : usuarioCliente ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirMiCuenta("resumen")}
                      className="px-3 py-1.5 rounded-md bg-[#15251e] border border-[#2d5a43] text-[#4ade80] font-semibold text-xs max-w-[160px] truncate"
                    >
                      {clienteNombrePerfil.trim() || usuarioCliente.email}
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionCliente}
                      className="px-2.5 py-1.5 rounded-md bg-[#14161b] border border-[#2a2e38] text-[#9ca3af] hover:text-white text-xs"
                    >
                      Salir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorLogin("");
                      setPestañaModalLogin("cliente");
                      setModalLoginOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-md bg-[#1c1f26] border border-[#d4a23c]/50 hover:bg-[#252219] text-[#e5b54f] font-bold text-xs transition"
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
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#181a20] border border-[#2b2f3a] text-[11px] font-semibold text-[#d4a23c]">
                      Miraflores &amp; Lince • Cartas, Torneos y Custodia
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.08]">
                      INTI TECH COLECCIONABLES
                    </h1>

                    <p className="text-sm sm:text-base text-[#b4bcc8] max-w-2xl leading-relaxed">
                      Singles, precons y torneos semanales de{" "}
                      <strong className="text-white">Riftbound</strong>,{" "}
                      <strong className="text-white">Magic</strong> y{" "}
                      <strong className="text-white">Pokémon</strong>, con
                      traslado y rastreo QR entre sedes.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => irVista("tienda")}
                        className="px-5 py-2.5 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold text-xs sm:text-sm transition"
                      >
                        Ver Catálogo
                      </button>
                      <button
                        type="button"
                        onClick={() => irVista("custodia_stock")}
                        className="px-4 py-2.5 rounded-md bg-[#181a20] hover:bg-[#20232b] border border-[#2e3340] text-white font-semibold text-xs sm:text-sm transition"
                      >
                        Deja tu Carta
                      </button>
                      <a
                        href={WHATSAPP_GENERAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 rounded-md bg-[#14291f] border border-[#25d366]/40 text-[#4ade80] font-semibold text-xs sm:text-sm"
                      >
                        WhatsApp
                      </a>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg tabular-nums">
                      <div className="bg-[#14161b] border border-[#23262f] rounded-md p-3">
                        <span className="text-lg sm:text-xl font-extrabold text-[#e5b54f] block">
                          2 Sedes
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Miraflores y Lince
                        </span>
                      </div>
                      <div className="bg-[#14161b] border border-[#23262f] rounded-md p-3">
                        <span className="text-lg sm:text-xl font-extrabold text-white block">
                          {cartas.length}+
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Singles
                        </span>
                      </div>
                      <div className="bg-[#14161b] border border-[#23262f] rounded-md p-3">
                        <span className="text-lg sm:text-xl font-extrabold text-white block">
                          QR Vivo
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Custodia
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    {videoDestacadoHero && (
                      <div className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#e5b54f]">
                            TikTok Destacado
                          </span>
                          <span className="text-[#9ca3af]">
                            {videoDestacadoHero.fechaEvento}
                          </span>
                        </div>
                        <h2 className="text-sm font-bold text-white">
                          {videoDestacadoHero.titulo}
                        </h2>
                        {videoDestacadoHero.tiktokUrl && (
                          <ReproductorTikTok url={videoDestacadoHero.tiktokUrl} />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 space-y-10">
                {errorDb && (
                  <div className="p-3 rounded-md bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                    {errorDb}
                  </div>
                )}

                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-white">
                        Buscador de Cartas
                      </h2>
                      <p className="text-xs text-[#9ca3af]">
                        Stock actual en Miraflores y Lince
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => irVista("tienda")}
                      className="text-xs font-bold text-[#e5b54f] hover:underline"
                    >
                      Catálogo completo ({cartas.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      placeholder="Buscar carta o expansión..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-6 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2 text-xs text-white"
                    />
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todos">Todos los juegos</option>
                      <option value="Magic">Magic</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Ambas sedes</option>
                      <option value="Miraflores">Miraflores</option>
                      <option value="Lince">Lince</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {cartasFiltradas.slice(0, 6).map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setCartaDetalleModal(c)}
                        className="bg-[#0e1014] border border-[#23262f] hover:border-[#d4a23c]/60 rounded-md p-3 flex items-center gap-3 cursor-pointer transition"
                      >
                        <ImagenCartaOficial carta={c} compacta />
                        <div className="min-w-0 flex-1 space-y-0.5 tabular-nums">
                          <span className="text-[10px] font-bold uppercase text-[#d4a23c] block">
                            {c.juego} • {c.condicion}
                          </span>
                          <h3 className="text-sm font-bold text-white truncate">
                            {c.nombre}
                          </h3>
                          <p className="text-[11px] text-[#9ca3af] truncate">
                            {c.expansion}
                          </p>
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
                    ))}
                  </div>
                </section>

                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h2 className="text-lg font-extrabold text-white">
                        Torneos y Clips
                      </h2>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {["todos", "Riftbound", "Magic", "Pokémon"].map(
                          (tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setFiltroJuegoArena(tag)}
                              className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                                filtroJuegoArena === tag
                                  ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                                  : "bg-[#14161b] border-[#262932] text-[#9ca3af]"
                              }`}
                            >
                              {tag === "todos" ? "Todos" : tag}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      {torneosFiltradosArena.slice(0, 4).map((item) => (
                        <article
                          key={item.id}
                          className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-[#d4a23c]">
                            <span>{item.juego}</span>
                            <span>{item.sede}</span>
                          </div>
                          <h3 className="text-sm font-bold text-white">
                            {item.titulo}
                          </h3>
                          <p className="text-[11px] text-[#9ca3af]">
                            {item.fechaEvento}
                          </p>
                          {item.tiktokUrl && (
                            <ReproductorTikTok url={item.tiktokUrl} />
                          )}
                        </article>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-3">
                    <h2 className="text-sm font-extrabold text-white">
                      Cartelera Facebook
                    </h2>
                    <ReproductorFacebook entrada={facebookEmbedParaInicio} />
                  </div>
                </section>
              </div>
            </main>
          ) : (
            <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
              {errorDb && (
                <div className="p-3 rounded-md bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                  {errorDb}
                </div>
              )}

              {vistaPublica === "mi_cuenta" && (
                <section className="space-y-5">
                  {!usuarioCliente ? (
                    <div className="bg-[#14161b] border border-[#262932] rounded-lg p-6 max-w-xl mx-auto space-y-4">
                      <h1 className="text-lg font-extrabold text-white">
                        Mi Cuenta
                      </h1>
                      {renderAccesoClienteBox("bg-[#0e1014]")}
                    </div>
                  ) : (
                    <>
                      <div className="bg-[#14161b] border border-[#262932] rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-lg font-extrabold text-white">
                              {clienteNombrePerfil.trim() ||
                                usuarioCliente.email}
                            </h1>
                            <span className="px-2 py-0.5 rounded bg-[#0e1014] border border-[#2a2e38] font-mono text-[10px] text-[#e5b54f]">
                              {codigoIdCliente}
                            </span>
                          </div>
                          <p className="text-xs text-[#9ca3af]">
                            {usuarioCliente.email} • Sede:{" "}
                            <strong className="text-[#4ade80]">
                              {clienteSedePreferida}
                            </strong>
                            {whatsappClienteCanonico.length >= 9 && (
                              <> • WhatsApp: {whatsappClienteCanonico}</>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCodigoGeneradoPaso1("");
                              setIdCustodiaPaso1(null);
                              setOrigenCustodia(clienteSedePreferida);
                              setVistaPublica("custodia_stock");
                              setTabModuloPublico("preregistro");
                              sincronizarUrl(
                                "custodia_stock",
                                tabMiCuenta,
                                tabGestion,
                                "preregistro"
                              );
                            }}
                            className="px-4 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs"
                          >
                            + Dejar carta
                          </button>
                          <button
                            type="button"
                            onClick={cerrarSesionCliente}
                            className="px-3 py-2 rounded-md bg-[#0e1014] border border-[#2a2e38] text-[#9ca3af] text-xs"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap border-b border-[#23262f] pb-3">
                        {(
                          [
                            { id: "resumen", label: "Resumen" },
                            {
                              id: "custodias",
                              label: `Custodias (${historialCliente.length})`,
                            },
                            { id: "compras", label: "Reservas" },
                            { id: "perfil", label: "Perfil" },
                            { id: "seguridad", label: "Seguridad" },
                          ] as { id: TabMiCuenta; label: string }[]
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setTabMiCuenta(tab.id);
                              sincronizarUrl("mi_cuenta", tab.id);
                            }}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                              tabMiCuenta === tab.id
                                ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                                : "text-[#9ca3af] hover:text-white"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {tabMiCuenta === "resumen" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                          <div className="bg-[#14161b] border border-[#262932] rounded-lg p-4">
                            <span className="text-xs text-[#9ca3af]">
                              Activas
                            </span>
                            <span className="text-2xl font-extrabold text-[#e5b54f] block mt-1">
                              {custodiasActivasCliente.length}
                            </span>
                          </div>
                          <div className="bg-[#14161b] border border-[#262932] rounded-lg p-4">
                            <span className="text-xs text-[#9ca3af]">
                              Listas para recoger
                            </span>
                            <span className="text-2xl font-extrabold text-[#4ade80] block mt-1">
                              {custodiasListasCliente.length}
                            </span>
                          </div>
                          <div className="bg-[#14161b] border border-[#262932] rounded-lg p-4">
                            <span className="text-xs text-[#9ca3af]">
                              Total envíos
                            </span>
                            <span className="text-2xl font-extrabold text-white block mt-1">
                              {historialCliente.length}
                            </span>
                          </div>
                        </div>
                      )}

                      {tabMiCuenta === "custodias" && (
                        <div className="space-y-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {(
                              [
                                {
                                  id: "todas",
                                  label: `Todas (${historialCliente.length})`,
                                },
                                {
                                  id: "activas",
                                  label: `Activas (${custodiasActivasCliente.length})`,
                                },
                                {
                                  id: "listas",
                                  label: `Listas (${custodiasListasCliente.length})`,
                                },
                                {
                                  id: "entregadas",
                                  label: `Entregadas (${custodiasEntregadasCliente.length})`,
                                },
                              ] as const
                            ).map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setFiltroCustodiasCliente(f.id)}
                                className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                                  filtroCustodiasCliente === f.id
                                    ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                                    : "bg-[#14161b] border-[#262932] text-[#9ca3af]"
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>

                          {historialClienteFiltrado.length === 0 ? (
                            <div className="bg-[#14161b] border border-[#262932] rounded-lg p-8 text-center text-xs text-[#9ca3af]">
                              No hay custodias en este filtro.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {historialClienteFiltrado.map((item) => {
                                const det = analizarDetallePaquete(
                                  item.detalleCarta
                                );
                                return (
                                  <div
                                    key={item.id}
                                    className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-3 text-xs"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <span className="font-mono font-bold text-[#e5b54f]">
                                          #{item.codigo}
                                        </span>
                                        <h3 className="font-bold text-white">
                                          {det.textoLimpio}
                                        </h3>
                                        <p className="text-[#9ca3af]">
                                          {item.origen} → {item.destino}
                                        </p>
                                      </div>
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeEstadoTabla(
                                          item.estado
                                        )}`}
                                      >
                                        {item.estado}
                                      </span>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setQrCustodiaModal(item)}
                                        className="px-3 py-1.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-[11px]"
                                      >
                                        Ver QR
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copiarTexto(
                                            `${origenAppUrl}/?pedido=${encodeURIComponent(
                                              item.codigo
                                            )}`,
                                            "Enlace"
                                          )
                                        }
                                        className="px-3 py-1.5 rounded-md bg-[#0e1014] border border-[#2a2e38] text-[#e5b54f] text-[11px]"
                                      >
                                        Copiar enlace
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {tabMiCuenta === "compras" && (
                        <div className="bg-[#14161b] border border-[#262932] rounded-lg p-6 text-center space-y-2 text-xs">
                          <h2 className="font-bold text-white">
                            Sin reservas registradas
                          </h2>
                          <p className="text-[#9ca3af]">
                            Las reservas de cartas se coordinan por WhatsApp.
                          </p>
                        </div>
                      )}

                      {tabMiCuenta === "perfil" && (
                        <form
                          onSubmit={guardarPerfilCliente}
                          className="bg-[#14161b] border border-[#262932] rounded-lg p-6 max-w-xl space-y-3 text-xs"
                        >
                          <input
                            type="email"
                            value={usuarioCliente.email || ""}
                            disabled
                            className="w-full bg-[#0e1014] border border-[#23262f] rounded-md px-3 py-2 text-[#9ca3af]"
                          />
                          <input
                            type="text"
                            placeholder="Nombre completo"
                            value={clienteNombrePerfil}
                            onChange={(e) =>
                              setClienteNombrePerfil(e.target.value)
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <input
                            type="tel"
                            required
                            placeholder="WhatsApp (9 dígitos)"
                            value={clienteWhatsappPerfil}
                            onChange={(e) =>
                              setClienteWhatsappPerfil(e.target.value)
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          />
                          <select
                            value={clienteSedePreferida}
                            onChange={(e) =>
                              setClienteSedePreferida(
                                e.target.value as "Miraflores" | "Lince"
                              )
                            }
                            className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                          >
                            <option value="Miraflores">Miraflores</option>
                            <option value="Lince">Lince</option>
                          </select>
                          {errorPerfilCliente && (
                            <p className="text-red-400">{errorPerfilCliente}</p>
                          )}
                          {avisoPerfilCliente && (
                            <p className="text-[#4ade80]">
                              {avisoPerfilCliente}
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={guardandoPerfilCliente}
                            className="px-4 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold"
                          >
                            {guardandoPerfilCliente ? "Guardando..." : "Guardar"}
                          </button>
                        </form>
                      )}

                      {tabMiCuenta === "seguridad" && (
                        <div className="bg-[#14161b] border border-[#262932] rounded-lg p-6 max-w-xl space-y-3 text-xs">
                          {modoAccesoCliente === "google" ? (
                            <p className="text-[#d1d5db]">
                              Cuenta vinculada a Google.
                            </p>
                          ) : (
                            <form
                              onSubmit={cambiarClaveCliente}
                              className="space-y-3"
                            >
                              <input
                                type="password"
                                placeholder="Nueva contraseña (mín. 6)"
                                value={clienteNuevaClave}
                                onChange={(e) =>
                                  setClienteNuevaClave(e.target.value)
                                }
                                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                              />
                              <input
                                type="password"
                                placeholder="Confirmar contraseña"
                                value={clienteConfirmarClave}
                                onChange={(e) =>
                                  setClienteConfirmarClave(e.target.value)
                                }
                                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
                              />
                              {errorClaveCliente && (
                                <p className="text-red-400">
                                  {errorClaveCliente}
                                </p>
                              )}
                              {avisoClaveCliente && (
                                <p className="text-[#4ade80]">
                                  {avisoClaveCliente}
                                </p>
                              )}
                              <button
                                type="submit"
                                disabled={guardandoClaveCliente}
                                className="px-4 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold"
                              >
                                Actualizar clave
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </section>
              )}

              {vistaPublica === "tienda" && (
                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <h1 className="text-lg font-extrabold text-white">
                    Catálogo ({cartasFiltradas.length})
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      placeholder="Buscar carta..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-6 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todos">Todos</option>
                      <option value="Magic">Magic</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Ambas sedes</option>
                      <option value="Miraflores">Miraflores</option>
                      <option value="Lince">Lince</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {cartasFiltradas.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setCartaDetalleModal(c)}
                        className="bg-[#0e1014] border border-[#23262f] hover:border-[#d4a23c]/60 rounded-md p-3 flex items-center gap-3 cursor-pointer"
                      >
                        <ImagenCartaOficial carta={c} compacta />
                        <div className="min-w-0 flex-1 space-y-0.5 tabular-nums">
                          <span className="text-[10px] font-bold uppercase text-[#d4a23c]">
                            {c.juego} • {c.condicion}
                          </span>
                          <h3 className="text-sm font-bold text-white truncate">
                            {c.nombre}
                          </h3>
                          <p className="text-[11px] text-[#9ca3af] truncate">
                            {c.expansion}
                          </p>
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
                    ))}
                  </div>
                </section>
              )}

              {vistaPublica === "torneos" && (
                <section className="space-y-4">
                  <h1 className="text-lg font-extrabold text-white">
                    Torneos y Redes
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                    {torneosNoticias.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#14161b] border border-[#262932] rounded-lg p-4 space-y-2.5"
                      >
                        <span className="text-[11px] font-bold text-[#e5b54f]">
                          {item.fechaEvento} • {item.sede}
                        </span>
                        <h3 className="text-sm font-bold text-white">
                          {item.titulo}
                        </h3>
                        <p className="text-xs text-[#9ca3af]">
                          {item.descripcion}
                        </p>
                        {item.tiktokUrl && (
                          <ReproductorTikTok url={item.tiktokUrl} />
                        )}
                        {item.facebookEmbed && (
                          <ReproductorFacebook entrada={item.facebookEmbed} />
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {vistaPublica === "sedes" && (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(["Miraflores", "Lince"] as const).map((sedeKey) => {
                    const info = CONFIG_SEDES[sedeKey];
                    return (
                      <div
                        key={sedeKey}
                        className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-3 text-xs"
                      >
                        <h2 className="text-base font-extrabold text-white">
                          Inti Tech {sedeKey}
                        </h2>
                        <p className="text-[#d1d5db]">{info.direccion}</p>
                        <p className="text-[#9ca3af]">{info.horario}</p>
                        <div className="flex gap-2 pt-1">
                          <a
                            href={construirUrlWhatsapp(
                              info.whatsapp,
                              `Hola Inti Tech ${sedeKey}, quisiera consultar.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-md bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-bold"
                          >
                            WhatsApp
                          </a>
                          <a
                            href={info.mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-md bg-[#252219] border border-[#d4a23c]/40 text-[#e5b54f] font-bold"
                          >
                            Maps
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              {vistaPublica === "custodia_stock" && (
                <section className="bg-[#14161b] border border-[#262932] rounded-lg p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="text-lg font-extrabold text-white">
                        Deja tu Carta
                      </h1>
                      <p className="text-xs text-[#9ca3af]">
                        Pre-registro en dos pasos y rastreo con código QR.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTabModuloPublico("consultar");
                          sincronizarUrl(
                            "custodia_stock",
                            tabMiCuenta,
                            tabGestion,
                            "consultar"
                          );
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold ${
                          tabModuloPublico === "consultar"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#0e1014] text-[#9ca3af] border border-[#2a2e38]"
                        }`}
                      >
                        Rastrear QR
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorCustodia("");
                          setCodigoGeneradoPaso1("");
                          setIdCustodiaPaso1(null);
                          setTabModuloPublico("preregistro");
                          sincronizarUrl(
                            "custodia_stock",
                            tabMiCuenta,
                            tabGestion,
                            "preregistro"
                          );
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold ${
                          tabModuloPublico === "preregistro"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#0e1014] text-[#9ca3af] border border-[#2a2e38]"
                        }`}
                      >
                        Registrar
                      </button>
                    </div>
                  </div>

                  {tabModuloPublico === "consultar" ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Ej. CUST-2001"
                        value={codigoConsulta}
                        onChange={(e) => setCodigoConsulta(e.target.value)}
                        className="max-w-sm w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2 text-xs font-mono uppercase text-white"
                      />

                      {custodiaMatch && infoPaqueteSeguimiento ? (
                        <div className="bg-[#0e1014] border border-[#23262f] rounded-lg p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <div className="bg-white p-2 rounded shrink-0">
                                <QRCodeSVG
                                  value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                    custodiaMatch.codigo
                                  )}`}
                                  size={120}
                                  bgColor="#ffffff"
                                  fgColor="#000000"
                                />
                              </div>
                              <div className="space-y-1 text-xs">
                                <span className="font-mono font-bold text-[#e5b54f]">
                                  #{custodiaMatch.codigo}
                                </span>
                                <h3 className="text-sm font-bold text-white">
                                  {infoPaqueteSeguimiento.textoLimpio}
                                </h3>
                                <p className="text-[#9ca3af]">
                                  {custodiaMatch.origen} →{" "}
                                  {custodiaMatch.destino} • Recoge:{" "}
                                  {custodiaMatch.comprador}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${badgeEstadoTabla(
                                custodiaMatch.estado
                              )}`}
                            >
                              {custodiaMatch.estado}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {ESTADOS_CUSTODIA.map((paso, idx) => (
                              <div
                                key={paso}
                                className={`p-2 rounded border text-center text-[10px] font-semibold ${
                                  idx <= indiceEstadoActual
                                    ? "bg-[#252219] border-[#d4a23c]/60 text-[#f3d078]"
                                    : "bg-[#14161b] border-[#23262f] text-[#6b7280]"
                                }`}
                              >
                                {paso}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#6b7280]">
                          Ingresa un código CUST-XXXX válido.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {renderFormularioCustodiaDosPasos("bg-[#0e1014]", false)}
                      {ultimoCodigoCustodia && (
                        <p className="text-[#4ade80] text-xs pt-1">
                          Ticket registrado:{" "}
                          <strong>{ultimoCodigoCustodia}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </section>
              )}
            </main>
          )}
        </>
      )}

      {/* Barra inferior fija en móvil para navegación fluida */}
      {!enPanelInterno && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0e1014]/95 border-t border-[#23262f] grid grid-cols-4 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => irVista("inicio")}
            className={`py-2.5 ${
              vistaPublica === "inicio" ? "text-[#e5b54f]" : "text-[#9ca3af]"
            }`}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => irVista("tienda")}
            className={`py-2.5 ${
              vistaPublica === "tienda" ? "text-[#e5b54f]" : "text-[#9ca3af]"
            }`}
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => irVista("custodia_stock")}
            className={`py-2.5 ${
              vistaPublica === "custodia_stock"
                ? "text-[#e5b54f]"
                : "text-[#9ca3af]"
            }`}
          >
            Custodia
          </button>
          <button
            type="button"
            onClick={() => {
              if (usuarioCliente) {
                abrirMiCuenta("resumen");
              } else {
                setPestañaModalLogin("cliente");
                setModalLoginOpen(true);
              }
            }}
            className={`py-2.5 ${
              vistaPublica === "mi_cuenta" ? "text-[#4ade80]" : "text-[#9ca3af]"
            }`}
          >
            {usuarioCliente ? "Cuenta" : "Entrar"}
          </button>
        </nav>
      )}

      {/* Toast discreto */}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-5 right-5 z-50 bg-[#181a20] border border-[#d4a23c]/60 text-white text-xs font-semibold px-3.5 py-2 rounded-md">
          {toastMsg}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#0e1014] border-t border-[#22252e] py-4 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#9ca3af]">
          <span>© 2026 INTI TECH COLECCIONABLES — Miraflores &amp; Lince</span>
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href={WHATSAPP_GENERAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#4ade80]"
            >
              WhatsApp
            </a>
            <a
              href={FACEBOOK_OFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#93c5fd]"
            >
              Facebook
            </a>
            <a
              href={TIKTOK_OFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#e5b54f]"
            >
              TikTok
            </a>
          </div>
        </div>
      </footer>

      {/* Modal obligatorio de WhatsApp al conectar cuenta (Punto 2) */}
      {usuarioCliente && !cuentaActiva && modalCompletarWhatsapp && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <form
            onSubmit={guardarWhatsappOnboarding}
            className="bg-[#14161b] border border-[#d4a23c]/60 rounded-xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-white">
              Registra tu WhatsApp
            </h3>
            <p className="text-[#d1d5db] leading-relaxed">
              Necesitamos tu número de 9 dígitos para enlazar automáticamente los
              paquetes dejados a tu nombre en Inti Tech.
            </p>
            <input
              type="tel"
              required
              placeholder="Ej. 989826899"
              value={whatsappOnboardingInput}
              onChange={(e) => setWhatsappOnboardingInput(e.target.value)}
              className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
            />
            <button
              type="submit"
              disabled={guardandoWhatsappOnboarding}
              className="w-full py-2.5 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold"
            >
              {guardandoWhatsappOnboarding
                ? "Vinculando..."
                : "Guardar y vincular paquetes"}
            </button>
          </form>
        </div>
      )}

      {/* Modal rápido por código en la tabla de custodias (Puntos 3 y 5) */}
      {custodiaModalRapido && cuentaActiva && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalDetalleCustodiaId(null)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-white font-mono">
                #{custodiaModalRapido.codigo}
              </h3>
              <button
                type="button"
                onClick={() => setModalDetalleCustodiaId(null)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>

            <p className="text-[#d1d5db]">
              Recoge:{" "}
              <strong className="text-white">
                {custodiaModalRapido.comprador}
              </strong>{" "}
              ({custodiaModalRapido.contactoComprador}) •{" "}
              {custodiaModalRapido.origen} → {custodiaModalRapido.destino}
            </p>

            <div>
              <label className="block text-[#9ca3af] mb-1">Nuevo estado</label>
              <select
                value={estadoDraftDetalle}
                onChange={(e) =>
                  setEstadoDraftDetalle(e.target.value as EstadoCustodia)
                }
                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3 py-2 text-white"
              >
                {ESTADOS_CUSTODIA.map((est) => (
                  <option key={est} value={est}>
                    {est}
                  </option>
                ))}
              </select>
            </div>

            {estadoDraftDetalle === "Entregado" && (
              <div>
                <label className="block text-[#e5b54f] font-bold mb-1">
                  Comisión interna (S/.)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={comisionModalInput}
                  onChange={(e) =>
                    setComisionModalInput(Number(e.target.value))
                  }
                  className="w-full bg-[#0e1014] border border-[#d4a23c]/50 rounded-md px-3 py-2 text-white"
                />
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalDetalleCustodiaId(null)}
                className="flex-1 py-2.5 rounded-md bg-[#0e1014] border border-[#2a2e38] text-[#9ca3af] font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  solicitarActualizarEstadoCustodia(
                    custodiaModalRapido.id,
                    estadoDraftDetalle,
                    comisionModalInput
                  )
                }
                className="flex-1 py-2.5 rounded-md bg-[#1f7a4c] hover:bg-[#25945c] text-white font-bold"
              >
                Guardar estado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Login unificado (Cliente / Staff) */}
      {modalLoginOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalLoginOpen(false)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                Iniciar sesión
              </h3>
              <button
                type="button"
                onClick={() => setModalLoginOpen(false)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 bg-[#0e1014] p-1 rounded-md border border-[#23262f] text-xs font-bold">
              <button
                type="button"
                onClick={() => setPestañaModalLogin("cliente")}
                className={`py-2 rounded ${
                  pestañaModalLogin === "cliente"
                    ? "bg-[#252219] text-[#e5b54f]"
                    : "text-[#9ca3af]"
                }`}
              >
                Cliente
              </button>
              <button
                type="button"
                onClick={() => setPestañaModalLogin("staff")}
                className={`py-2 rounded ${
                  pestañaModalLogin === "staff"
                    ? "bg-[#252219] text-[#e5b54f]"
                    : "text-[#9ca3af]"
                }`}
              >
                Staff / Admin
              </button>
            </div>

            {pestañaModalLogin === "cliente" ? (
              renderAccesoClienteBox("bg-[#0e1014]")
            ) : (
              <form
                onSubmit={iniciarSesionStaff}
                className="space-y-3.5 text-xs bg-[#0e1014] border border-[#2a2e38] rounded-lg p-5"
              >
                <div>
                  <label className="block text-[#9ca3af] mb-1">Usuario</label>
                  <input
                    type="text"
                    value={usuarioLogin}
                    onChange={(e) => setUsuarioLogin(e.target.value)}
                    className="w-full bg-[#14161b] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#9ca3af] mb-1">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={passwordLogin}
                    onChange={(e) => setPasswordLogin(e.target.value)}
                    className="w-full bg-[#14161b] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
                  />
                </div>
                {errorLogin && (
                  <p className="text-red-400 text-xs">{errorLogin}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-md bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-bold"
                >
                  Entrar al Panel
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
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-md w-full p-6 space-y-4 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-[#e5b54f]">
                #{qrCustodiaModal.codigo}
              </span>
              <button
                type="button"
                onClick={() => setQrCustodiaModal(null)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>
            <div className="bg-white p-3.5 rounded-lg inline-block mx-auto">
              <QRCodeSVG
                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                  qrCustodiaModal.codigo
                )}`}
                size={196}
              />
            </div>
            <p className="text-sm font-bold text-white">
              {analizarDetallePaquete(qrCustodiaModal.detalleCarta).textoLimpio}
            </p>
            <button
              type="button"
              onClick={() => setQrCustodiaModal(null)}
              className="w-full py-2.5 rounded-md bg-[#252219] border border-[#d4a23c]/40 text-[#e5b54f] font-bold text-xs"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {modalPerfilOpen && cuentaActiva && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalPerfilOpen(false)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-white">
                Mi Perfil ({cuentaActiva.usuario})
              </h3>
              <button
                type="button"
                onClick={() => setModalPerfilOpen(false)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>
            <form onSubmit={guardarCambiosPerfil} className="space-y-3 text-xs">
              <input
                type="file"
                accept="image/*"
                onChange={manejarFotoPerfil}
                className="text-[11px] text-[#e5b54f]"
              />
              <input
                type="text"
                value={perfilNombreDraft}
                onChange={(e) => setPerfilNombreDraft(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
              />
              <select
                value={perfilSedeDraft}
                onChange={(e) =>
                  setPerfilSedeDraft(e.target.value as "Miraflores" | "Lince")
                }
                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
              >
                <option value="Miraflores">Miraflores</option>
                <option value="Lince">Lince</option>
              </select>
              <input
                type="password"
                placeholder="Nueva contraseña (opcional)"
                value={nuevaClavePerfil}
                onChange={(e) => setNuevaClavePerfil(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
              />
              <input
                type="password"
                placeholder="Confirmar contraseña"
                value={confirmarClavePerfil}
                onChange={(e) => setConfirmarClavePerfil(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#2a2e38] rounded-md px-3.5 py-2.5 text-white"
              />
              {errorPerfil && <p className="text-red-400">{errorPerfil}</p>}
              {avisoPerfil && <p className="text-[#4ade80]">{avisoPerfil}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#d4a23c] text-[#121316] font-bold"
              >
                Guardar
              </button>
            </form>
          </div>
        </div>
      )}

      {modalNuevaCustodiaStaff && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalNuevaCustodiaStaff(false)}
        >
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-white">
                Nueva Custodia
              </h3>
              <button
                type="button"
                onClick={() => setModalNuevaCustodiaStaff(false)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>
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
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl max-w-3xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCartaDetalleModal(null)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              <ImagenCartaOficial carta={cartaDetalleModal} />
              <div className="space-y-2.5 flex-1 text-xs w-full">
                <span className="text-[10px] font-bold uppercase text-[#d4a23c]">
                  {cartaDetalleModal.juego} • {cartaDetalleModal.rareza}
                </span>
                <h3 className="text-xl font-black text-white">
                  {cartaDetalleModal.nombre}
                </h3>
                <p className="text-[#9ca3af]">
                  {cartaDetalleModal.expansion} • {cartaDetalleModal.idioma} •{" "}
                  {cartaDetalleModal.condicion}
                </p>
                <p className="text-xl font-black text-[#e5b54f] tabular-nums">
                  S/. {cartaDetalleModal.precio.toFixed(2)}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <a
                    href={construirUrlWhatsapp(
                      CONFIG_SEDES.Miraflores.whatsapp,
                      `Hola Inti Tech Miraflores, me interesa reservar "${cartaDetalleModal.nombre}".`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 rounded-md bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-bold text-center"
                  >
                    Reservar Miraflores ({cartaDetalleModal.miraflores})
                  </a>
                  <a
                    href={construirUrlWhatsapp(
                      CONFIG_SEDES.Lince.whatsapp,
                      `Hola Inti Tech Lince, me interesa reservar "${cartaDetalleModal.nombre}".`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 rounded-md bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-bold text-center"
                  >
                    Reservar Lince ({cartaDetalleModal.lince})
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmacion && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#14161b] border border-[#d4a23c]/50 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-extrabold text-white">
              Confirmar operación
            </h3>
            <p className="text-xs text-[#d1d5db] leading-relaxed">
              {confirmacion.detalle}
            </p>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={() => setConfirmacion(null)}
                className="px-4 py-2 rounded-md bg-[#0e1014] border border-[#2a2e38] text-xs text-[#9ca3af]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={ejecutarConfirmacion}
                className="px-4 py-2 rounded-md bg-[#d4a23c] text-[#121316] font-bold text-xs"
              >
                {ejecutandoConfirmacion ? "Guardando..." : "Confirmar"}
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
          <div
            className="bg-[#14161b] border border-[#2a2e38] rounded-xl p-5 max-w-2xl w-full space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-[#e5b54f]">Evidencia</span>
              <button
                type="button"
                onClick={() => setFotoModalUrl(null)}
                className="text-[#9ca3af] hover:text-white"
              >
                Cerrar ✕
              </button>
            </div>
            <img
              src={fotoModalUrl}
              alt="Evidencia"
              className="w-full max-h-[75vh] object-contain rounded bg-[#0c0d10]"
            />
          </div>
        </div>
      )}
    </div>
  );
}