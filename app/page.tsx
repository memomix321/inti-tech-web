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

type TipoPaqueteCustodia =
  | "Paquete de cartas"
  | "Producto (Deckbox, binders,etc)";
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
    <div className="w-full overflow-x-auto rounded-xl border border-[#2c3344] bg-white shadow-inner">
      <div className="min-w-[300px] max-w-[500px] mx-auto">
        <iframe
          src={src}
          title="Publicación de Facebook Inti Tech Coleccionables"
          width="500"
          height="601"
          style={{ border: "none", overflow: "hidden", width: "100%" }}
          scrolling="no"
          frameBorder={0}
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      </div>
    </div>
  );
}

function ReproductorTikTok({ url }: { url: string }) {
  const [embedHtml, setEmbedHtml] = useState<string>("");
  const [cargandoEmbed, setCargandoEmbed] = useState<boolean>(true);
  const videoId = extraerIdTikTok(url);

  useEffect(() => {
    let activo = true;
    const cargarEmbed = async () => {
      setCargandoEmbed(true);
      setEmbedHtml("");

      try {
        const res = await fetch(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`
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
      <div className="rounded-xl border border-[#2e323c] bg-[#0e1013] p-8 text-center text-xs text-[#9ca3af] animate-pulse">
        Cargando video de @intitechcoleccionables...
      </div>
    );
  }

  if (embedHtml) {
    return (
      <div className="pt-1">
        <div
          className="rounded-xl overflow-hidden border border-[#2e323c] bg-[#0e1013] [&>blockquote]:!m-0 [&>blockquote]:!w-full [&>blockquote]:!max-w-full [&>blockquote]:!min-w-0 [&>blockquote>div]:!w-full [&>blockquote>div]:!max-w-full [&>blockquote>section]:!w-full [&>blockquote>section]:!max-w-full [&>blockquote>section]:!min-w-0 [&_iframe]:!max-w-full"
          dangerouslySetInnerHTML={{ __html: embedHtml }}
        />
      </div>
    );
  }

  if (videoId) {
    return (
      <div className="pt-1">
        <div className="rounded-xl overflow-hidden border border-[#2e323c] bg-black aspect-[9/16] w-full max-h-[540px]">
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
    <div className="rounded-xl border border-[#2e323c] bg-[#0e1013] p-4 text-center text-xs text-[#9ca3af] space-y-2">
      <p>Abre este clip directamente en nuestro TikTok oficial.</p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-block px-3.5 py-1.5 rounded-lg bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold"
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

  useEffect(() => {
    let activo = true;
    const buscarImagen = async () => {
      setBuscando(true);
      setUrlImagen(null);
      const nombreLimpio = carta.nombre
        .replace(/\b(ex|gx|vmax|vstar|v|holo|foil|alt art|full art)\b/gi, "")
        .trim();

      let encontrada: string | null = null;
      try {
        if (carta.juego === "Magic") {
          const res = await fetch(
            `https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(
              carta.nombre
            )}`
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
            )}`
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
        // Mantiene respaldo visual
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
    };
  }, [carta.juego, carta.nombre, compacta]);

  const dimensiones = compacta ? "w-20 h-28" : "w-64 sm:w-72 aspect-[5/7]";

  if (buscando) {
    return (
      <div
        className={`${dimensiones} rounded-xl bg-[#121316] border border-[#2a2e39] flex items-center justify-center text-xs text-[#9ca3af] text-center px-3 animate-pulse shrink-0`}
      >
        Cargando carta...
      </div>
    );
  }

  if (urlImagen) {
    return (
      <img
        src={urlImagen}
        alt={carta.nombre}
        className={`${dimensiones} ${
          compacta ? "object-cover" : "object-contain bg-[#0c0d10] p-1.5"
        } rounded-xl border border-[#d4a23c]/50 shadow-2xl shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dimensiones} rounded-xl bg-gradient-to-br from-[#1d2029] to-[#121316] border border-[#2e323c] flex flex-col items-center justify-center gap-1 shrink-0`}
    >
      <span
        className={
          compacta
            ? "text-lg font-black text-[#e5b54f]"
            : "text-4xl font-black text-[#e5b54f]"
        }
      >
        {carta.imagen || "TCG"}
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
    comisionServicio: Number(row.comision_servicio ?? 5),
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
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f0c75e] via-[#d4a23c] to-[#8c6419] p-[2px] shadow-[0_0_20px_rgba(212,162,60,0.3)] shrink-0">
        <div className="w-full h-full rounded-full bg-[#121316] flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 text-[#e5b54f]"
            fill="currentColor"
          >
            <circle cx="12" cy="12" r="5" />
            <path
              d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="leading-none">
        <span className="block font-black tracking-wider text-base sm:text-lg text-white">
          INTI TECH
        </span>
        <span className="block text-[10px] font-bold tracking-[0.28em] text-[#e5b54f] mt-0.5">
          {compact ? "PANEL INTERNO" : "COLECCIONABLES"}
        </span>
      </div>
    </div>
  );
}

export default function IntiTechApp() {
  // Cuentas y sesión Staff / Admin
  const [cuentasStaff, setCuentasStaff] = useState<CuentaStaff[]>(CUENTAS_INICIALES);
  const [cuentaActiva, setCuentaActiva] = useState<CuentaStaff | null>(null);
  const [modalLoginOpen, setModalLoginOpen] = useState<boolean>(false);
  const [usuarioLogin, setUsuarioLogin] = useState<string>("IntiNato");
  const [passwordLogin, setPasswordLogin] = useState<string>("");
  const [errorLogin, setErrorLogin] = useState<string>("");

  // Auth de Cliente (Google / Correo / Invitado)
  const [usuarioCliente, setUsuarioCliente] = useState<User | null>(null);
  const [modoAccesoCliente, setModoAccesoCliente] = useState<
    "invitado" | "google" | "correo"
  >("invitado");
  const [modoAuthCorreo, setModoAuthCorreo] = useState<"login" | "registro">("login");
  const [correoClienteInput, setCorreoClienteInput] = useState<string>("");
  const [claveClienteInput, setClaveClienteInput] = useState<string>("");
  const [cargandoAuthCliente, setCargandoAuthCliente] = useState<boolean>(false);
  const [avisoAuthCliente, setAvisoAuthCliente] = useState<string>("");
  const [errorAuthCliente, setErrorAuthCliente] = useState<string>("");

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
  const [guardandoPerfilCliente, setGuardandoPerfilCliente] = useState<boolean>(false);
  const [avisoPerfilCliente, setAvisoPerfilCliente] = useState<string>("");
  const [errorPerfilCliente, setErrorPerfilCliente] = useState<string>("");
  const [clienteNuevaClave, setClienteNuevaClave] = useState<string>("");
  const [clienteConfirmarClave, setClienteConfirmarClave] = useState<string>("");
  const [guardandoClaveCliente, setGuardandoClaveCliente] = useState<boolean>(false);
  const [avisoClaveCliente, setAvisoClaveCliente] = useState<string>("");
  const [errorClaveCliente, setErrorClaveCliente] = useState<string>("");
  const [qrCustodiaModal, setQrCustodiaModal] = useState<EncomiendaCliente | null>(null);

  // Modal Mi Perfil (Staff)
  const [modalPerfilOpen, setModalPerfilOpen] = useState<boolean>(false);
  const [perfilNombreDraft, setPerfilNombreDraft] = useState<string>("");
  const [perfilSedeDraft, setPerfilSedeDraft] = useState<"Miraflores" | "Lince">("Miraflores");
  const [perfilAvatarDraft, setPerfilAvatarDraft] = useState<string>("");
  const [nuevaClavePerfil, setNuevaClavePerfil] = useState<string>("");
  const [confirmarClavePerfil, setConfirmarClavePerfil] = useState<string>("");
  const [avisoPerfil, setAvisoPerfil] = useState<string>("");
  const [errorPerfil, setErrorPerfil] = useState<string>("");

  // Admin: crear o editar cuentas de trabajadores
  const [nuevoUsuarioStaff, setNuevoUsuarioStaff] = useState<string>("");
  const [nuevoNombreStaff, setNuevoNombreStaff] = useState<string>("");
  const [nuevoPasswordStaff, setNuevoPasswordStaff] = useState<string>("inti123");
  const [nuevoRolStaff, setNuevoRolStaff] = useState<"trabajador" | "admin">("trabajador");
  const [nuevaSedeStaff, setNuevaSedeStaff] = useState<"Miraflores" | "Lince">("Miraflores");
  const [avisoCuentaAdmin, setAvisoCuentaAdmin] = useState<string>("");
  const [errorCuentaAdmin, setErrorCuentaAdmin] = useState<string>("");

  // Torneos y Noticias con TikTok + Facebook
  const [torneosNoticias, setTorneosNoticias] = useState<NoticiaTorneo[]>(TORNEOS_INICIALES);
  const [torneoTituloInput, setTorneoTituloInput] = useState<string>("");
  const [torneoFechaInput, setTorneoFechaInput] = useState<string>("");
  const [torneoSedeInput, setTorneoSedeInput] = useState<"Miraflores" | "Lince" | "Ambas">("Miraflores");
  const [torneoJuegoInput, setTorneoJuegoInput] = useState<string>("Riftbound TCG");
  const [torneoDescInput, setTorneoDescInput] = useState<string>("");
  const [torneoTiktokInput, setTorneoTiktokInput] = useState<string>("");
  const [torneoFacebookInput, setTorneoFacebookInput] = useState<string>("");
  const [avisoTorneoAdmin, setAvisoTorneoAdmin] = useState<string>("");
  const [errorTorneoAdmin, setErrorTorneoAdmin] = useState<string>("");
  const [filtroJuegoArena, setFiltroJuegoArena] = useState<string>("todos");

  // Navegación pública y gestión
  const [vistaPublica, setVistaPublica] = useState<VistaPublica>("inicio");
  const [tabGestion, setTabGestion] = useState<TabGestion>("custodias");
  const [tabModuloPublico, setTabModuloPublico] = useState<
    "consultar" | "preregistro" | "historial"
  >("consultar");

  const [juegoFiltro, setJuegoFiltro] = useState<string>("todos");
  const [sedeFiltroPublico, setSedeFiltroPublico] = useState<string>("todas");
  const [busqueda, setBusqueda] = useState<string>("");
  const [cartaDetalleModal, setCartaDetalleModal] = useState<Carta | null>(null);

  const [cartas, setCartas] = useState<Carta[]>([]);
  const [borradoresCartas, setBorradoresCartas] = useState<Record<number, Carta>>({});
  const [encomiendas, setEncomiendas] = useState<EncomiendaCliente[]>([]);
  const [cargandoDb, setCargandoDb] = useState<boolean>(true);
  const [errorDb, setErrorDb] = useState<string>("");

  const [confirmacion, setConfirmacion] = useState<ConfirmacionPendiente | null>(null);
  const [ejecutandoConfirmacion, setEjecutandoConfirmacion] = useState<boolean>(false);

  // Formulario Deja tu Carta / Nueva Custodia
  const [compradorInput, setCompradorInput] = useState<string>("");
  const [contactoCompradorInput, setContactoCompradorInput] = useState<string>("");
  const [tipoPaqueteInput, setTipoPaqueteInput] = useState<TipoPaqueteCustodia>(
    "Paquete de cartas"
  );
  const [comisionInput, setComisionInput] = useState<number>(5.0);
  const [origenCustodia, setOrigenCustodia] = useState<"Miraflores" | "Lince">("Miraflores");
  const [destinoCustodia, setDestinoCustodia] = useState<"Miraflores" | "Lince">("Lince");
  const [fotoBase64Input, setFotoBase64Input] = useState<string>("");
  const [nombreFotoInput, setNombreFotoInput] = useState<string>("");
  const [errorCustodia, setErrorCustodia] = useState<string>("");
  const [ultimoCodigoCustodia, setUltimoCodigoCustodia] = useState<string>("");
  const [guardandoCustodia, setGuardandoCustodia] = useState<boolean>(false);
  const [codigoGeneradoPaso1, setCodigoGeneradoPaso1] = useState<string>("");
  const [idCustodiaPaso1, setIdCustodiaPaso1] = useState<number | null>(null);

  // Filtros y selección Panel de Gestión
  const [busquedaCustodia, setBusquedaCustodia] = useState<string>("");
  const [filtroSedeGestion, setFiltroSedeGestion] = useState<"todas" | "Miraflores" | "Lince">("todas");
  const [filtroEstadoCustodia, setFiltroEstadoCustodia] = useState<string>("todos");
  const [avisoEstadoCustodia, setAvisoEstadoCustodia] = useState<string>("");
  const [custodiaSeleccionadaId, setCustodiaSeleccionadaId] = useState<number | null>(null);
  const [estadoDraftDetalle, setEstadoDraftDetalle] = useState<EstadoCustodia>("Pre-registrado");
  const [modalNuevaCustodiaStaff, setModalNuevaCustodiaStaff] = useState<boolean>(false);

  // Formulario Nueva Carta Admin
  const [nuevaNombre, setNuevaNombre] = useState<string>("");
  const [nuevaJuego, setNuevaJuego] = useState<"Pokémon" | "Magic">("Magic");
  const [nuevaExpansion, setNuevaExpansion] = useState<string>("");
  const [nuevaRareza, setNuevaRareza] = useState<string>("Rare");
  const [nuevaIdioma, setNuevaIdioma] = useState<string>("Inglés");
  const [nuevaCondicion, setNuevaCondicion] = useState<CondicionCarta>("Como Nuevo");
  const [nuevaPrecio, setNuevaPrecio] = useState<number>(50);
  const [nuevaMiraflores, setNuevaMiraflores] = useState<number>(1);
  const [nuevaLince, setNuevaLince] = useState<number>(1);
  const [errorAdminCarta, setErrorAdminCarta] = useState<string>("");
  const [avisoAdminCarta, setAvisoAdminCarta] = useState<string>("");

  // Consulta Ticket Público
  const [codigoConsulta, setCodigoConsulta] = useState<string>("CUST-2001");
  const [fotoModalUrl, setFotoModalUrl] = useState<string | null>(null);
  const [origenAppUrl, setOrigenAppUrl] = useState<string>("http://localhost:3000");
  const [ahoraMs, setAhoraMs] = useState<number>(0);

  const rol: RolUsuario = cuentaActiva ? cuentaActiva.rol : "usuario";
  const puedeVerStaff = rol === "trabajador" || rol === "admin";
  const puedeVerAdmin = rol === "admin";

  const sincronizarMetadataCliente = (user: User | null) => {
    if (!user) return;
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const nombreMeta = String(meta.nombre_completo || meta.full_name || meta.name || "");
    const whatsappMeta = String(meta.whatsapp || "");
    const sedeMeta = meta.sede_preferida === "Lince" ? "Lince" : "Miraflores";
    setClienteNombrePerfil(nombreMeta);
    setClienteWhatsappPerfil(whatsappMeta);
    setClienteSedePreferida(sedeMeta);
    setOrigenCustodia(sedeMeta);
  };

  const abrirMiCuenta = (tab: TabMiCuenta = "resumen") => {
    setTabMiCuenta(tab);
    setVistaPublica("mi_cuenta");
  };

  const guardarSesionLocal = (cuenta: CuentaStaff | null) => {
    if (typeof window === "undefined") return;
    if (!cuenta) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(cuenta));
    }
  };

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

  // Auth Cliente: Google OAuth
  const iniciarSesionGoogleCliente = async () => {
    setErrorAuthCliente("");
    setAvisoAuthCliente("");
    setCargandoAuthCliente(true);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/?seccion=cuenta`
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

  // Auth Cliente: Correo y contraseña (login o registro)
  const enviarAuthCorreoCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAuthCliente("");
    setAvisoAuthCliente("");

    const emailLimpio = correoClienteInput.trim();
    const passLimpio = claveClienteInput.trim();

    if (!emailLimpio || passLimpio.length < 6) {
      setErrorAuthCliente("Ingresa un correo válido y una contraseña de al menos 6 caracteres.");
      return;
    }

    setCargandoAuthCliente(true);
    if (modoAuthCorreo === "registro") {
      const { data, error } = await supabase.auth.signUp({
        email: emailLimpio,
        password: passLimpio,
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
      }
      setAvisoAuthCliente(
        "Cuenta creada. Si tu proyecto pide confirmación por correo, revisa tu bandeja."
      );
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailLimpio,
        password: passLimpio,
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
        setAvisoAuthCliente(`Sesión iniciada como ${data.user.email}.`);
      }
    }
  };

  const guardarPerfilCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioCliente) return;
    setErrorPerfilCliente("");
    setAvisoPerfilCliente("");
    setGuardandoPerfilCliente(true);

    const { data, error } = await supabase.auth.updateUser({
      data: {
        nombre_completo: clienteNombrePerfil.trim(),
        whatsapp: clienteWhatsappPerfil.trim(),
        sede_preferida: clienteSedePreferida,
      },
    });

    setGuardandoPerfilCliente(false);
    if (error) {
      setErrorPerfilCliente(`No se pudo guardar tu perfil: ${error.message}`);
      return;
    }

    if (data.user) {
      setUsuarioCliente(data.user);
    }
    setOrigenCustodia(clienteSedePreferida);
    setAvisoPerfilCliente(
      "Perfil guardado. Tu sede preferida se usará automáticamente en Deja tu Carta."
    );
  };

  const cambiarClaveCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorClaveCliente("");
    setAvisoClaveCliente("");

    if (clienteNuevaClave.trim().length < 6) {
      setErrorClaveCliente("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (clienteNuevaClave.trim() !== clienteConfirmarClave.trim()) {
      setErrorClaveCliente("La nueva contraseña y su confirmación no coinciden.");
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
  };

  const cerrarSesionCliente = async () => {
    await supabase.auth.signOut();
    setUsuarioCliente(null);
    setModoAccesoCliente("invitado");
    setAvisoAuthCliente("");
    setErrorAuthCliente("");
    if (vistaPublica === "mi_cuenta") {
      setVistaPublica("inicio");
    }
    if (tabModuloPublico === "historial") {
      setTabModuloPublico("preregistro");
    }
  };

  const sincronizarCuentaEnDb = async (cuenta: CuentaStaff) => {
    await supabase.from("cuentas_staff").upsert(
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
      setErrorLogin("Esta cuenta está desactivada. Consulta con el administrador.");
      return;
    }

    const actualizada: CuentaStaff = {
      ...encontrada,
      ultimoAcceso: new Date().toLocaleString("es-PE"),
    };

    setCuentasStaff((prev) => {
      const existe = prev.some((c) => c.usuario.toLowerCase() === actualizada.usuario.toLowerCase());
      return existe
        ? prev.map((c) =>
            c.usuario.toLowerCase() === actualizada.usuario.toLowerCase() ? actualizada : c
          )
        : [...prev, actualizada];
    });
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    setVistaPublica("panel");
    setTabGestion("custodias");
    setModalLoginOpen(false);
    setPasswordLogin("");
    await sincronizarCuentaEnDb(actualizada);
  };

  const cerrarSesionStaff = () => {
    setCuentaActiva(null);
    guardarSesionLocal(null);
    setModalPerfilOpen(false);
    setVistaPublica("inicio");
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

    setCuentasStaff((prev) => prev.map((c) => (c.id === actualizada.id ? actualizada : c)));
    setCuentaActiva(actualizada);
    guardarSesionLocal(actualizada);
    setNuevaClavePerfil("");
    setConfirmarClavePerfil("");
    setAvisoPerfil("Perfil y contraseña actualizados.");
    await sincronizarCuentaEnDb(actualizada);
  };

  const crearCuentaDesdeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCuentaAdmin("");
    setAvisoCuentaAdmin("");
    if (!puedeVerAdmin) return;

    const userClean = nuevoUsuarioStaff.trim();
    if (!userClean || !nuevoPasswordStaff.trim()) {
      setErrorCuentaAdmin("Ingresa el nombre de usuario (ej. IntiSofia) y una contraseña.");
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
    setAvisoCuentaAdmin(`Cuenta "${nuevaCuenta.usuario}" creada.`);
    await sincronizarCuentaEnDb(nuevaCuenta);
  };

  const cambiarClaveCuentaAdmin = async (id: string, nuevaClave: string) => {
    if (!puedeVerAdmin || !nuevaClave.trim()) return;
    const objetivo = cuentasStaff.find((c) => c.id === id);
    if (!objetivo) return;
    const actualizada = { ...objetivo, password: nuevaClave.trim() };
    setCuentasStaff((prev) => prev.map((c) => (c.id === id ? actualizada : c)));
    if (cuentaActiva?.id === id) {
      setCuentaActiva(actualizada);
      guardarSesionLocal(actualizada);
    }
    setAvisoCuentaAdmin(`Contraseña de ${objetivo.usuario} actualizada.`);
    await sincronizarCuentaEnDb(actualizada);
  };

  const alternarEstadoCuentaAdmin = async (id: string) => {
    if (!puedeVerAdmin) return;
    const objetivo = cuentasStaff.find((c) => c.id === id);
    if (!objetivo) return;
    const actualizada = { ...objetivo, activo: !objetivo.activo };
    setCuentasStaff((prev) => prev.map((c) => (c.id === id ? actualizada : c)));
    setAvisoCuentaAdmin(
      `Cuenta ${objetivo.usuario} marcada como ${actualizada.activo ? "ACTIVA" : "SUSPENDIDA"}.`
    );
    await sincronizarCuentaEnDb(actualizada);
  };

  const publicarTorneoRedes = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorTorneoAdmin("");
    setAvisoTorneoAdmin("");
    if (!puedeVerStaff || !cuentaActiva) return;

    if (!torneoTituloInput.trim() || !torneoFechaInput.trim()) {
      setErrorTorneoAdmin("Ingresa al menos el título del torneo/noticia y la fecha u hora.");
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
        facebookEmbed: data.facebook_embed ? String(data.facebook_embed) : undefined,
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
    if (typeof window !== "undefined") {
      setOrigenAppUrl(window.location.origin);

      const sesionGuardada = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (sesionGuardada) {
        try {
          const parsed = JSON.parse(sesionGuardada) as CuentaStaff;
          if (parsed?.usuario && parsed?.activo !== false) {
            setCuentaActiva(parsed);
          }
        } catch {
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
        }
      }

      const params = new URLSearchParams(window.location.search);
      const pedidoParam = params.get("pedido");
      const seccionParam = params.get("seccion");
      if (pedidoParam) {
        setCodigoConsulta(pedidoParam.toUpperCase());
        setVistaPublica("custodia_stock");
        setTabModuloPublico("consultar");
      } else if (seccionParam === "cuenta") {
        setVistaPublica("mi_cuenta");
        setTabMiCuenta("resumen");
      } else if (seccionParam === "historial") {
        setVistaPublica("mi_cuenta");
        setTabMiCuenta("custodias");
      }
    }

    const cargarSesionClienteInicial = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUsuarioCliente(data.user);
        const provider = data.user.app_metadata?.provider;
        setModoAccesoCliente(provider === "google" ? "google" : "correo");
        sincronizarMetadataCliente(data.user);
      }
    };
    cargarSesionClienteInicial();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      setUsuarioCliente(u);
      if (u) {
        const provider = u.app_metadata?.provider;
        setModoAccesoCliente(provider === "google" ? "google" : "correo");
        sincronizarMetadataCliente(u);
        if (event === "SIGNED_IN") {
          setVistaPublica("mi_cuenta");
          setTabMiCuenta("resumen");
        }
      }
    });

    const cargarDatosIniciales = async () => {
      setCargandoDb(true);
      setErrorDb("");

      const { data: cuentasDb } = await supabase.from("cuentas_staff").select("*");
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
          ultimoAcceso: row.ultimo_acceso ? String(row.ultimo_acceso) : undefined,
        }));
        const idsExistentes = new Set(mapeadasCuentas.map((c) => c.usuario.toLowerCase()));
        const combinadas = [
          ...mapeadasCuentas,
          ...CUENTAS_INICIALES.filter((c) => !idsExistentes.has(c.usuario.toLowerCase())),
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
          facebookEmbed: row.facebook_embed ? String(row.facebook_embed) : undefined,
          publicadoPor: row.publicado_por ? String(row.publicado_por) : undefined,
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
    };
  }, []);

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

  // PASO 1: Registra los datos y entrega el código CUST-XXXX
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

    const detalleFormateado = `[${tipoPaqueteInput}] ${tipoPaqueteInput}`;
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

    const payload = {
      codigo: codigoCustodia,
      fecha_registro: new Date(marcaTiempo).toISOString(),
      vendedor: nombreQuienDeja,
      contacto_vendedor: clienteWhatsappPerfil.trim() || "No requerido",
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
      foto_url: null,
      gestionado_por: autorRegistro,
      cliente_user_id: !cuentaActiva && usuarioCliente ? usuarioCliente.id : null,
      cliente_email: !cuentaActiva && usuarioCliente ? usuarioCliente.email || null : null,
    };

    const { data, error } = await supabase.from("custodias").insert([payload]).select().single();
    setGuardandoCustodia(false);

    if (error || !data) {
      setErrorCustodia(
        `No se pudo generar el código en Supabase: ${error?.message || "Error desconocido"}`
      );
      return;
    }

    const creada: EncomiendaCliente = mapearCustodiaDesdeDb(data);
    setEncomiendas((prev) => [creada, ...prev]);
    setIdCustodiaPaso1(creada.id);
    setCodigoGeneradoPaso1(creada.codigo);
    setFotoBase64Input("");
    setNombreFotoInput("");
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
        `No se pudo guardar la foto en Supabase: ${error?.message || "Error desconocido"}`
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
    setTipoPaqueteInput("Paquete de cartas");
    setComisionInput(5.0);
    setFotoBase64Input("");
    setNombreFotoInput("");
  };

  const solicitarAlternarComisionPagada = (id: number) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    setAvisoEstadoCustodia("");
    const actual = encomiendas.find((e) => e.id === id);
    if (!actual) return;

    const nuevoValor = !actual.comisionPagada;
    const accionTexto = nuevoValor
      ? `Marcar comisión como PAGADA en ${actual.codigo} (S/. ${actual.comisionServicio.toFixed(2)}) como ${cuentaActiva.usuario}`
      : `Marcar comisión como PENDIENTE en ${actual.codigo} como ${cuentaActiva.usuario}`;

    pedirConfirmacion(accionTexto, async () => {
      const { error } = await supabase
        .from("custodias")
        .update({ comision_pagada: nuevoValor, gestionado_por: cuentaActiva.usuario })
        .eq("id", id);

      if (error) {
        setAvisoEstadoCustodia(`Error al actualizar comisión: ${error.message}`);
        return;
      }

      setEncomiendas((prev) =>
        prev.map((enc) =>
          enc.id === id
            ? { ...enc, comisionPagada: nuevoValor, gestionadoPor: cuentaActiva.usuario }
            : enc
        )
      );
    });
  };

  const solicitarActualizarEstadoCustodia = (id: number, nuevoEstado: EstadoCustodia) => {
    if (!puedeVerStaff || !cuentaActiva) return;
    setAvisoEstadoCustodia("");

    const objetivo = encomiendas.find((e) => e.id === id);
    if (!objetivo || objetivo.estado === nuevoEstado) return;

    const exigeComision = nuevoEstado !== "Pre-registrado";
    if (exigeComision && !objetivo.comisionPagada) {
      setAvisoEstadoCustodia(
        `Marca primero "Comisión pagada" en ${objetivo.codigo} antes de cambiar a "${nuevoEstado}".`
      );
      setEstadoDraftDetalle(objetivo.estado);
      return;
    }

    const { textoLimpio } = analizarDetallePaquete(objetivo.detalleCarta);

    pedirConfirmacion(
      `Cambiar estado de ${objetivo.codigo} (${textoLimpio}) de "${objetivo.estado}" a "${nuevoEstado}" (${cuentaActiva.usuario})`,
      async () => {
        const { error } = await supabase
          .from("custodias")
          .update({ estado: nuevoEstado, gestionado_por: cuentaActiva.usuario })
          .eq("id", id);

        if (error) {
          setAvisoEstadoCustodia(`Error al actualizar estado: ${error.message}`);
          return;
        }

        setEncomiendas((prev) =>
          prev.map((enc) =>
            enc.id === id
              ? { ...enc, estado: nuevoEstado, gestionadoPor: cuentaActiva.usuario }
              : enc
          )
        );
        if (custodiaSeleccionadaId === id) {
          setEstadoDraftDetalle(nuevoEstado);
        }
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
        const restantes = encomiendas.filter((enc) => enc.id !== id);
        setEncomiendas(restantes);
        if (custodiaSeleccionadaId === id) {
          const siguiente = restantes[0] || null;
          setCustodiaSeleccionadaId(siguiente ? siguiente.id : null);
          setEstadoDraftDetalle(siguiente ? siguiente.estado : "Pre-registrado");
        }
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
      `Guardar cambios en "${original.nombre}": Precio S/. ${borrador.precio.toFixed(
        2
      )}, Miraflores: ${borrador.miraflores}, Lince: ${borrador.lince}, Estado: ${borrador.condicion}`,
      async () => {
        if (id > 0) {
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

  const trasladosPendientes = encomiendas.filter(
    (e) => e.estado === "Recepcionado en origen" || e.estado === "En tránsito"
  );

  const haceSieteDias = ahoraMs > 0 ? ahoraMs - 7 * 24 * 60 * 60 * 1000 : 0;
  const custodiasSemana =
    ahoraMs > 0
      ? encomiendas.filter((e) => new Date(e.fechaRegistro).getTime() >= haceSieteDias)
      : encomiendas;

  const historialCliente = usuarioCliente
    ? encomiendas.filter(
        (e) =>
          (e.clienteUserId && e.clienteUserId === usuarioCliente.id) ||
          (usuarioCliente.email &&
            e.clienteEmail &&
            e.clienteEmail.toLowerCase() === usuarioCliente.email.toLowerCase())
      )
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
    if (filtroCustodiasCliente === "listas") return e.estado === "Listo para recoger";
    if (filtroCustodiasCliente === "entregadas") return e.estado === "Entregado";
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

  const custodiaSeleccionada =
    encomiendas.find((e) => e.id === custodiaSeleccionadaId) ||
    encomiendasFiltradas[0] ||
    encomiendas[0] ||
    null;

  const seleccionarCustodiaParaPanel = (enc: EncomiendaCliente) => {
    setCustodiaSeleccionadaId(enc.id);
    setEstadoDraftDetalle(enc.estado);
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
  const detalleSeleccionadoInfo = custodiaSeleccionada
    ? analizarDetallePaquete(custodiaSeleccionada.detalleCarta)
    : null;

  const badgeEstadoTabla = (estado: EstadoCustodia) => {
    if (estado === "Recepcionado en origen" || estado === "En tránsito") {
      return "bg-[#1a3a2a] text-[#4ade80] border-[#22543d]";
    }
    if (estado === "Listo para recoger") {
      return "bg-[#3d2e14] text-[#fbbf24] border-[#785316]";
    }
    if (estado === "Entregado") {
      return "bg-[#252830] text-[#9ca3af] border-[#374151]";
    }
    return "bg-[#2a2315] text-[#e5b54f] border-[#6b5220]";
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

  const enPanelInterno = puedeVerStaff && cuentaActiva && vistaPublica === "panel";

  const renderAccesoClienteBox = (bgInputClass: string) => {
    return (
      <div
        className={`${bgInputClass} border border-[#2d323e] rounded-xl p-4 space-y-3 text-xs`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#e5b54f] block">
              Acceso de Cliente (Opcional para guardar tu historial)
            </span>
            <p className="text-[#d1d5db]">
              {usuarioCliente
                ? `Sesión activa: ${usuarioCliente.email} (${
                    modoAccesoCliente === "google" ? "Google" : "Correo"
                  }). Tus envíos se guardan en Mi Cuenta.`
                : "Inicia sesión con Google o correo para ver tu historial, o continúa como invitado."}
            </p>
          </div>
          {usuarioCliente && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => abrirMiCuenta("resumen")}
                className="px-3 py-1.5 rounded-lg bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold"
              >
                Ir a Mi Cuenta
              </button>
              <button
                type="button"
                onClick={cerrarSesionCliente}
                className="px-3 py-1.5 rounded-lg bg-[#1a1c22] border border-[#2e323c] text-[#9ca3af] hover:text-white font-semibold"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={cargandoAuthCliente}
            onClick={iniciarSesionGoogleCliente}
            className="px-3.5 py-2 rounded-lg bg-white text-[#121316] hover:bg-[#e5e7eb] font-extrabold transition"
          >
            {cargandoAuthCliente ? "Conectando..." : "Continuar con Google"}
          </button>

          <button
            type="button"
            onClick={() => {
              setModoAccesoCliente("correo");
              setErrorAuthCliente("");
              setAvisoAuthCliente("");
            }}
            className={`px-3.5 py-2 rounded-lg border font-bold transition ${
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
              setAvisoAuthCliente("Modo invitado activo: se generará tu código QR sin cuenta.");
            }}
            className={`px-3.5 py-2 rounded-lg border font-bold transition ${
              modoAccesoCliente === "invitado" && !usuarioCliente
                ? "bg-[#1f2430] border-[#60a5fa]/60 text-[#93c5fd]"
                : "bg-[#121316] border-[#2e323c] text-[#9ca3af] hover:text-white"
            }`}
          >
            Continuar sin cuenta (Invitado)
          </button>
        </div>

        {modoAccesoCliente === "correo" && !usuarioCliente && (
          <div className="pt-3 border-t border-[#262932] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setModoAuthCorreo("login");
                  setErrorAuthCliente("");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold border transition ${
                  modoAuthCorreo === "login"
                    ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                    : "bg-[#0e1014] border-[#2e323c] text-[#9ca3af] hover:text-white"
                }`}
              >
                Ya tengo cuenta (Iniciar sesión)
              </button>
              <button
                type="button"
                onClick={() => {
                  setModoAuthCorreo("registro");
                  setErrorAuthCliente("");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold border transition ${
                  modoAuthCorreo === "registro"
                    ? "bg-[#d4a23c] border-[#e5b54f] text-[#121316]"
                    : "bg-[#1a1812] border-[#d4a23c]/60 text-[#f3d078] hover:bg-[#252219]"
                }`}
              >
                + Crear cuenta nueva
              </button>
            </div>

            <form
              onSubmit={enviarAuthCorreoCliente}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              <input
                type="email"
                placeholder="Tu correo electrónico"
                value={correoClienteInput}
                onChange={(e) => setCorreoClienteInput(e.target.value)}
                className="bg-[#0e1014] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
              />
              <input
                type="password"
                placeholder="Contraseña (mín. 6 caracteres)"
                value={claveClienteInput}
                onChange={(e) => setClaveClienteInput(e.target.value)}
                className="bg-[#0e1014] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
              />
              <button
                type="submit"
                disabled={cargandoAuthCliente}
                className="bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold rounded-lg px-3 py-2 transition"
              >
                {modoAuthCorreo === "login" ? "Iniciar sesión" : "Registrar mi cuenta"}
              </button>
            </form>
          </div>
        )}

        {errorAuthCliente && <p className="text-red-400 text-[11px]">{errorAuthCliente}</p>}
        {avisoAuthCliente && <p className="text-[#4ade80] text-[11px]">{avisoAuthCliente}</p>}
      </div>
    );
  };

  const renderFormularioCustodiaDosPasos = (bgInputClass: string, enModal = false) => {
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
              className={`${spanFull} bg-[#1a1812] border border-[#d4a23c]/40 rounded-xl px-3.5 py-2.5 text-[11px] text-[#f3d078]`}
            >
              <strong>Paso 1 de 2:</strong> Indica quién recoge el paquete para obtener tu código
              único <span className="font-mono font-bold">CUST-XXXX</span>. Luego lo escribirás en
              el paquete o producto antes de tomar la foto.
            </div>

            <input
              type="text"
              placeholder="Nombre de quien recoge"
              value={compradorInput}
              onChange={(e) => setCompradorInput(e.target.value)}
              className={`${bgInputClass} border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white`}
            />
            <input
              type="text"
              placeholder="WhatsApp de quien recoge"
              value={contactoCompradorInput}
              onChange={(e) => setContactoCompradorInput(e.target.value)}
              className={`${bgInputClass} border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white`}
            />

            <select
              value={tipoPaqueteInput}
              onChange={(e) => setTipoPaqueteInput(e.target.value as TipoPaqueteCustodia)}
              className={`${spanFull} ${bgInputClass} border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white`}
            >
              <option value="Paquete de cartas">Paquete de cartas</option>
              <option value="Producto (Deckbox, binders,etc)">
                Producto (Deckbox, binders,etc)
              </option>
            </select>

            <div>
              <label className="block text-[11px] text-[#9ca3af] mb-1">
                Sede donde la dejas (Origen)
              </label>
              <select
                value={origenCustodia}
                onChange={(e) => setOrigenCustodia(e.target.value as "Miraflores" | "Lince")}
                className={`w-full ${bgInputClass} border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white`}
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
                onChange={(e) => setDestinoCustodia(e.target.value as "Miraflores" | "Lince")}
                className={`w-full ${bgInputClass} border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white`}
              >
                <option value="Miraflores">Sede Miraflores</option>
                <option value="Lince">Sede Lince</option>
              </select>
            </div>

            {errorCustodia && (
              <p className={`${spanFull} text-red-400 text-xs`}>{errorCustodia}</p>
            )}

            <div className={`${spanFull} flex justify-end pt-1`}>
              <button
                type="submit"
                disabled={guardandoCustodia}
                className="px-5 py-2.5 rounded-xl bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs transition"
              >
                {guardandoCustodia
                  ? "Generando código..."
                  : "Paso 1: Obtener Código de Custodia"}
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
        <div className="bg-[#18150f] border-2 border-[#d4a23c] rounded-2xl p-4 sm:p-5 text-center space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#e5b54f] block">
            Paso 2 de 2 • Código Asignado
          </span>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider bg-[#0e1014] px-4 py-1.5 rounded-xl border border-[#d4a23c]/60">
              {codigoGeneradoPaso1}
            </span>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(codigoGeneradoPaso1)}
              className="px-3 py-1.5 rounded-lg bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] font-bold text-[11px]"
            >
              Copiar código
            </button>
          </div>
          <p className="text-xs text-[#d1d5db] max-w-xl mx-auto pt-1">
            Escribe{" "}
            <strong className="text-[#f3d078] font-mono">{codigoGeneradoPaso1}</strong> en un
            papel, etiqueta o sobre junto al paquete o producto y tómale una foto clara para
            finalizar el ticket QR.
          </p>
        </div>

        <div
          className={`${bgInputClass} border border-[#2e323c] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <label className="text-xs text-[#e5b54f] font-semibold cursor-pointer space-y-1">
            <span className="block">
              Adjuntar foto con el código{" "}
              <span className="font-mono underline">{codigoGeneradoPaso1}</span> visible:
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
                Foto cargada: {nombreFotoInput}
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={guardandoCustodia}
            className="px-5 py-2.5 rounded-xl bg-[#1f7a4c] hover:bg-[#25945c] text-white font-extrabold text-xs transition shrink-0"
          >
            {guardandoCustodia ? "Guardando foto..." : "Finalizar y Generar Ticket QR"}
          </button>
        </div>

        {errorCustodia && <p className="text-red-400 text-xs">{errorCustodia}</p>}
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#e8eef5] font-sans flex flex-col">
      {enPanelInterno && cuentaActiva ? (
        <>
          <header className="bg-[#181a1f] border-b border-[#2a2d35]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-8 flex-wrap justify-center">
                <EmblemaIntiTech compact />

                <nav className="flex items-center gap-5 text-xs sm:text-sm font-medium text-[#a3aab8]">
                  <button
                    type="button"
                    onClick={() => setVistaPublica("inicio")}
                    className="hover:text-[#e5b54f] transition"
                  >
                    Inicio (Web Pública)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTabGestion("inventario")}
                    className={`hover:text-[#e5b54f] transition ${
                      tabGestion === "inventario" ? "text-[#e5b54f] font-bold" : ""
                    }`}
                  >
                    Tienda
                  </button>
                  <button
                    type="button"
                    onClick={() => setTabGestion("torneos_admin")}
                    className={`hover:text-[#e5b54f] transition ${
                      tabGestion === "torneos_admin" ? "text-[#e5b54f] font-bold" : ""
                    }`}
                  >
                    Torneos &amp; Redes
                  </button>
                  <button
                    type="button"
                    onClick={() => setTabGestion("custodias")}
                    className={`transition ${
                      tabGestion === "custodias"
                        ? "text-[#e5b54f] font-bold"
                        : "hover:text-[#e5b54f]"
                    }`}
                  >
                    Deja tu Carta (Panel)
                  </button>
                </nav>
              </div>

              <div className="flex items-center gap-3 bg-[#21242b] border border-[#3a3529] rounded-lg px-3.5 py-2">
                {cuentaActiva.avatarUrl ? (
                  <img
                    src={cuentaActiva.avatarUrl}
                    alt={cuentaActiva.usuario}
                    className="w-9 h-9 rounded-full object-cover border border-[#d4a23c] shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#2f2a1f] border border-[#d4a23c]/50 flex items-center justify-center text-[#e5b54f] font-extrabold text-xs shrink-0">
                    {cuentaActiva.usuario.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="text-left">
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="font-bold text-white">
                      {cuentaActiva.rol === "admin" ? "Admin" : "Trabajador"}:{" "}
                      {cuentaActiva.usuario}
                    </span>
                    <span className="text-[#9ca3af] text-[11px]">
                      (Sede: {cuentaActiva.sede})
                    </span>
                    <button
                      type="button"
                      onClick={cerrarSesionStaff}
                      className="text-[#9ca3af] hover:text-[#e5b54f] underline text-[11px]"
                    >
                      [Cerrar Sesión]
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#15171c] border border-[#d4a23c]/50 text-[10px] font-bold uppercase tracking-wider text-[#e5b54f]">
                      {cuentaActiva.rol}
                    </span>
                    <button
                      type="button"
                      onClick={abrirModalPerfil}
                      className="text-[11px] font-semibold text-[#e5b54f] hover:underline"
                    >
                      Mi Perfil (Foto / Clave)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-5">
            {errorDb && (
              <div className="p-3.5 rounded-lg bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                {errorDb}
              </div>
            )}

            <div className="space-y-4">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-wide text-white uppercase">
                PANEL DE GESTIÓN — INTI TECH TCG
              </h1>

              <div className="flex items-center gap-2 flex-wrap border-b border-[#262932] pb-3">
                <button
                  type="button"
                  onClick={() => setTabGestion("inventario")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    tabGestion === "inventario"
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                  }`}
                >
                  Inventario por Sede
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("custodias")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    tabGestion === "custodias"
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                  }`}
                >
                  Custodias con QR
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("traslados")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    tabGestion === "traslados"
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                  }`}
                >
                  Traslados ({trasladosPendientes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("torneos_admin")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    tabGestion === "torneos_admin"
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                  }`}
                >
                  Torneos, TikTok &amp; Facebook ({torneosNoticias.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTabGestion("reportes")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    tabGestion === "reportes"
                      ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                      : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                  }`}
                >
                  Reportes
                </button>
                {puedeVerAdmin && (
                  <button
                    type="button"
                    onClick={() => setTabGestion("cuentas")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                      tabGestion === "cuentas"
                        ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                        : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                    }`}
                  >
                    Cuentas Staff ({cuentasStaff.length})
                  </button>
                )}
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
                    <div className="xl:col-span-8 bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-sm sm:text-base font-bold text-white">
                            {tabGestion === "traslados"
                              ? "Traslados Activos entre Miraflores y Lince"
                              : "Gestión de Custodias (Miraflores & Lince)"}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorCustodia("");
                            setCodigoGeneradoPaso1("");
                            setIdCustodiaPaso1(null);
                            setModalNuevaCustodiaStaff(true);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs transition shrink-0"
                        >
                          + Nueva Custodia (Generar QR)
                        </button>
                      </div>

                      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              setFiltroSedeGestion(
                                filtroSedeGestion === "Miraflores" ? "todas" : "Miraflores"
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                              filtroSedeGestion === "Miraflores"
                                ? "bg-[#2b2518] border-[#d4a23c] text-[#e5b54f]"
                                : "bg-[#121316] border-[#2e323c] text-[#9ca3af] hover:text-white"
                            }`}
                          >
                            Sede: Miraflores
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFiltroSedeGestion(
                                filtroSedeGestion === "Lince" ? "todas" : "Lince"
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                              filtroSedeGestion === "Lince"
                                ? "bg-[#2b2518] border-[#d4a23c] text-[#e5b54f]"
                                : "bg-[#121316] border-[#2e323c] text-[#9ca3af] hover:text-white"
                            }`}
                          >
                            Sede: Lince
                          </button>
                          {filtroSedeGestion !== "todas" && (
                            <button
                              type="button"
                              onClick={() => setFiltroSedeGestion("todas")}
                              className="text-[11px] text-[#9ca3af] hover:text-[#e5b54f] underline"
                            >
                              Ver ambas
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-1 max-w-md">
                          <input
                            type="text"
                            placeholder="Buscar por cliente, ticket o código..."
                            value={busquedaCustodia}
                            onChange={(e) => setBusquedaCustodia(e.target.value)}
                            className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3.5 py-1.5 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#d4a23c]"
                          />
                          <select
                            value={filtroEstadoCustodia}
                            onChange={(e) => setFiltroEstadoCustodia(e.target.value)}
                            className="bg-[#121316] border border-[#2e323c] rounded-lg px-2.5 py-1.5 text-xs text-[#d1d5db]"
                          >
                            <option value="todos">Todos</option>
                            <option value="activas">Activas</option>
                            <option value="entregadas">Entregadas</option>
                          </select>
                        </div>
                      </div>

                      {avisoEstadoCustodia && (
                        <div className="p-2.5 rounded-lg bg-[#2b2518] border border-[#d4a23c]/50 text-[#f3d078] text-xs">
                          {avisoEstadoCustodia}
                        </div>
                      )}

                      <div className="text-xs font-semibold text-[#9ca3af] pt-1">
                        Listado activo de Custodias:
                      </div>

                      <div className="overflow-x-auto border border-[#262932] rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#121316] text-[#9ca3af] border-b border-[#262932]">
                            <tr>
                              <th className="px-3 py-2.5 font-semibold">Ticket</th>
                              <th className="px-3 py-2.5 font-semibold">Cliente</th>
                              <th className="px-3 py-2.5 font-semibold">Cartas</th>
                              <th className="px-3 py-2.5 font-semibold">Fecha</th>
                              <th className="px-3 py-2.5 font-semibold">Origen / Destino</th>
                              <th className="px-3 py-2.5 font-semibold">Foto Adjunta</th>
                              <th className="px-3 py-2.5 font-semibold">Estado</th>
                              <th className="px-3 py-2.5 font-semibold">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#23262f]">
                            {(tabGestion === "traslados"
                              ? trasladosPendientes
                              : encomiendasFiltradas
                            ).length === 0 ? (
                              <tr>
                                <td
                                  colSpan={8}
                                  className="px-4 py-8 text-center text-[#6b7280]"
                                >
                                  No hay registros de custodia para este filtro.
                                </td>
                              </tr>
                            ) : (
                              (tabGestion === "traslados"
                                ? trasladosPendientes
                                : encomiendasFiltradas
                              ).map((enc) => {
                                const { textoLimpio } = analizarDetallePaquete(enc.detalleCarta);
                                const seleccionada = custodiaSeleccionada?.id === enc.id;

                                return (
                                  <tr
                                    key={enc.id}
                                    onClick={() => seleccionarCustodiaParaPanel(enc)}
                                    className={`cursor-pointer transition ${
                                      seleccionada ? "bg-[#252219]" : "hover:bg-[#1e2128]"
                                    }`}
                                  >
                                    <td className="px-3 py-3 font-mono font-bold text-[#e5b54f] whitespace-nowrap">
                                      #{enc.codigo}
                                    </td>
                                    <td className="px-3 py-3">
                                      <div className="font-semibold text-white">
                                        {enc.comprador}
                                      </div>
                                      <div className="text-[11px] text-[#9ca3af]">
                                        ({enc.contactoComprador})
                                      </div>
                                    </td>
                                    <td className="px-3 py-3 max-w-[170px] text-[#d1d5db]">
                                      <p className="line-clamp-2">{textoLimpio}</p>
                                      {enc.gestionadoPor && (
                                        <span className="block text-[10px] text-[#d4a23c] mt-0.5">
                                          Por: {enc.gestionadoPor}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-[#9ca3af]">
                                      {new Date(enc.fechaRegistro).toLocaleDateString("es-PE")}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-[#e5e7eb]">
                                      <div>Origen: {enc.origen}</div>
                                      <div className="text-[10px] text-[#9ca3af]">
                                        Destino: {enc.destino}
                                      </div>
                                    </td>
                                    <td
                                      className="px-3 py-3"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {enc.fotoUrl ? (
                                        <button
                                          type="button"
                                          onClick={() => setFotoModalUrl(enc.fotoUrl || null)}
                                          className="block"
                                          title="Ampliar evidencia"
                                        >
                                          <img
                                            src={enc.fotoUrl}
                                            alt={enc.codigo}
                                            className="w-10 h-11 object-cover rounded border border-[#d4a23c]/50"
                                          />
                                        </button>
                                      ) : (
                                        <div className="w-10 h-11 rounded bg-[#121316] border border-[#2a2d35] flex items-center justify-center text-[10px] text-[#6b7280]">
                                          Sin foto
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap">
                                      <span
                                        className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${badgeEstadoTabla(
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
                                          onClick={() => seleccionarCustodiaParaPanel(enc)}
                                          className="text-left hover:text-[#e5b54f]"
                                        >
                                          [Ver QR]
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => seleccionarCustodiaParaPanel(enc)}
                                          className="text-left hover:text-[#e5b54f]"
                                        >
                                          [Modificar]
                                        </button>
                                        {enc.estado !== "Entregado" && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              solicitarActualizarEstadoCustodia(
                                                enc.id,
                                                "Entregado"
                                              )
                                            }
                                            className="text-left hover:text-[#4ade80]"
                                          >
                                            [Entregar]
                                          </button>
                                        )}
                                        {puedeVerAdmin && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              solicitarEliminarCustodiaAdmin(enc.id)
                                            }
                                            className="text-left text-red-400/80 hover:text-red-300"
                                          >
                                            [Anular]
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

                    <aside className="xl:col-span-4 bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5 space-y-4 xl:sticky xl:top-4">
                      <div>
                        <h3 className="text-xs font-extrabold tracking-wider text-[#e8eef5] uppercase">
                          DETALLE DE CUSTODIA SELECCIONADA
                        </h3>
                        {custodiaSeleccionada && (
                          <p className="text-xs font-mono font-bold text-[#e5b54f] mt-0.5">
                            #{custodiaSeleccionada.codigo}
                          </p>
                        )}
                      </div>

                      {custodiaSeleccionada && detalleSeleccionadoInfo ? (
                        <>
                          <div className="bg-[#121316] border border-[#262932] rounded-xl p-4 flex flex-col items-center justify-center gap-2">
                            <div className="bg-white p-2.5 rounded-lg">
                              <QRCodeSVG
                                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                  custodiaSeleccionada.codigo
                                )}`}
                                size={148}
                                bgColor="#ffffff"
                                fgColor="#000000"
                              />
                            </div>
                            <span className="text-[10px] font-mono text-[#9ca3af]">
                              QR TICKET: {custodiaSeleccionada.codigo}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs">
                            <p className="text-[#9ca3af]">Evidencia adjunta:</p>
                            <div className="flex items-center gap-3 bg-[#121316] border border-[#262932] rounded-lg p-2.5">
                              {custodiaSeleccionada.fotoUrl ? (
                                <img
                                  src={custodiaSeleccionada.fotoUrl}
                                  alt="Evidencia"
                                  onClick={() =>
                                    setFotoModalUrl(custodiaSeleccionada.fotoUrl || null)
                                  }
                                  className="w-12 h-14 object-cover rounded border border-[#d4a23c]/50 cursor-pointer shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-14 rounded bg-[#181a1f] border border-[#2a2d35] flex items-center justify-center text-[10px] text-[#6b7280] shrink-0">
                                  Sin foto
                                </div>
                              )}
                              <div className="min-w-0 space-y-0.5">
                                <p className="font-bold text-white truncate">
                                  {detalleSeleccionadoInfo.textoLimpio}
                                </p>
                                <p className="text-[11px] text-[#9ca3af] truncate">
                                  Recoge: {custodiaSeleccionada.comprador}
                                </p>
                                {custodiaSeleccionada.gestionadoPor && (
                                  <p className="text-[10px] text-[#d4a23c]">
                                    Registrado por: {custodiaSeleccionada.gestionadoPor}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 pt-1">
                                  <span
                                    className={`text-[10px] font-bold ${
                                      custodiaSeleccionada.comisionPagada
                                        ? "text-[#4ade80]"
                                        : "text-[#fbbf24]"
                                    }`}
                                  >
                                    Comisión S/. {custodiaSeleccionada.comisionServicio.toFixed(2)}{" "}
                                    ({custodiaSeleccionada.comisionPagada ? "Pagada" : "Pendiente"})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      solicitarAlternarComisionPagada(custodiaSeleccionada.id)
                                    }
                                    className="text-[10px] underline text-[#e5b54f] hover:text-white"
                                  >
                                    Cambiar
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs text-[#9ca3af] mb-1">
                                Estado:
                              </label>
                              <select
                                value={estadoDraftDetalle}
                                onChange={(e) =>
                                  setEstadoDraftDetalle(e.target.value as EstadoCustodia)
                                }
                                className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4a23c]"
                              >
                                {ESTADOS_CUSTODIA.map((est) => (
                                  <option key={est} value={est}>
                                    {est}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs text-[#9ca3af] mb-1">Ruta:</label>
                              <div className="w-full bg-[#121316] border border-[#262932] rounded-lg px-3 py-2 text-xs text-[#e5e7eb]">
                                Sede Origen: {custodiaSeleccionada.origen} → Sede Destino:{" "}
                                {custodiaSeleccionada.destino}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                const link = `${origenAppUrl}/?pedido=${encodeURIComponent(
                                  custodiaSeleccionada.codigo
                                )}`;
                                navigator.clipboard?.writeText(link);
                                setAvisoEstadoCustodia(
                                  `Enlace QR de ${custodiaSeleccionada.codigo} copiado al portapapeles.`
                                );
                              }}
                              className="py-2.5 px-3 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs transition"
                            >
                              Copiar / Ticket QR
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                solicitarActualizarEstadoCustodia(
                                  custodiaSeleccionada.id,
                                  estadoDraftDetalle !== custodiaSeleccionada.estado
                                    ? estadoDraftDetalle
                                    : "Entregado"
                                )
                              }
                              className="py-2.5 px-3 rounded-lg bg-[#1f7a4c] hover:bg-[#25945c] text-white font-extrabold text-xs transition"
                            >
                              {estadoDraftDetalle !== custodiaSeleccionada.estado
                                ? "Guardar Estado"
                                : "Registrar Entrega"}
                            </button>
                          </div>

                          {custodiaSeleccionada.contactoComprador &&
                            custodiaSeleccionada.contactoComprador !== "No indicado" && (
                              <a
                                href={construirUrlWhatsapp(
                                  custodiaSeleccionada.contactoComprador,
                                  `Hola ${custodiaSeleccionada.comprador}, te escribimos de Inti Tech Coleccionables. Tu custodia #${custodiaSeleccionada.codigo} (${detalleSeleccionadoInfo.textoLimpio}) se encuentra en estado: "${custodiaSeleccionada.estado}" en nuestra sede destino de ${custodiaSeleccionada.destino} (${CONFIG_SEDES[custodiaSeleccionada.destino].direccion}).`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full py-2.5 px-3 rounded-lg bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/40 text-[#4ade80] font-bold text-xs flex items-center justify-center gap-2 transition"
                              >
                                Avisar por WhatsApp ({custodiaSeleccionada.comprador})
                              </a>
                            )}
                        </>
                      ) : (
                        <p className="text-xs text-[#6b7280] py-8 text-center">
                          Selecciona una custodia de la tabla para ver su detalle.
                        </p>
                      )}
                    </aside>
                  </div>
                )}

                {tabGestion === "inventario" && (
                  <div className="space-y-5">
                    {puedeVerAdmin && (
                      <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5">
                        <h2 className="text-base font-bold text-white mb-3">
                          Agregar Nueva Carta al Inventario
                        </h2>
                        <form
                          onSubmit={agregarCartaAdmin}
                          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end text-xs"
                        >
                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Nombre de la carta
                            </label>
                            <input
                              type="text"
                              placeholder="Ej. Sol Ring / Charizard ex"
                              value={nuevaNombre}
                              onChange={(e) => setNuevaNombre(e.target.value)}
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Juego
                            </label>
                            <select
                              value={nuevaJuego}
                              onChange={(e) =>
                                setNuevaJuego(e.target.value as "Pokémon" | "Magic")
                              }
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            >
                              <option value="Magic">Magic</option>
                              <option value="Pokémon">Pokémon</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Expansión / Edición
                            </label>
                            <input
                              type="text"
                              placeholder="Ej. Commander Masters"
                              value={nuevaExpansion}
                              onChange={(e) => setNuevaExpansion(e.target.value)}
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Condición
                            </label>
                            <select
                              value={nuevaCondicion}
                              onChange={(e) =>
                                setNuevaCondicion(e.target.value as CondicionCarta)
                              }
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            >
                              {CONDICIONES_ES.map((cond) => (
                                <option key={cond} value={cond}>
                                  {cond}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#e5b54f] mb-1">
                              Precio (S/.)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="0.5"
                              value={nuevaPrecio}
                              onChange={(e) => setNuevaPrecio(Number(e.target.value))}
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Stock Miraflores
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={nuevaMiraflores}
                              onChange={(e) => setNuevaMiraflores(Number(e.target.value))}
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#9ca3af] mb-1">
                              Stock Lince
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={nuevaLince}
                              onChange={(e) => setNuevaLince(Number(e.target.value))}
                              className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold py-2 px-4 rounded-lg text-xs transition"
                          >
                            + Añadir Carta
                          </button>
                        </form>
                        {errorAdminCarta && (
                          <p className="text-red-400 text-xs mt-2">{errorAdminCarta}</p>
                        )}
                        {avisoAdminCarta && (
                          <p className="text-[#4ade80] text-xs mt-2">{avisoAdminCarta}</p>
                        )}
                      </div>
                    )}

                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5">
                      <h2 className="text-base font-bold text-white mb-3">
                        Stock por Sede (Miraflores &amp; Lince)
                      </h2>
                      <div className="overflow-x-auto border border-[#262932] rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#121316] text-[#9ca3af] border-b border-[#262932]">
                            <tr>
                              <th className="p-3">Carta</th>
                              <th className="p-3">Juego</th>
                              <th className="p-3">Condición</th>
                              <th className="p-3">Precio (S/.)</th>
                              <th className="p-3 text-center">Miraflores</th>
                              <th className="p-3 text-center">Lince</th>
                              <th className="p-3 text-center">Total</th>
                              {puedeVerAdmin && <th className="p-3 text-center">Acción</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#23262f]">
                            {cartas.map((c) => {
                              const borrador = borradoresCartas[c.id] || c;
                              const hayCambios =
                                borrador.precio !== c.precio ||
                                borrador.miraflores !== c.miraflores ||
                                borrador.lince !== c.lince ||
                                borrador.condicion !== c.condicion;

                              return (
                                <tr key={c.id} className="hover:bg-[#1e2128]">
                                  <td className="p-3 font-semibold text-white">
                                    {c.nombre}{" "}
                                    <span className="text-[11px] text-[#9ca3af]">
                                      ({c.expansion})
                                    </span>
                                  </td>
                                  <td className="p-3 text-[#d1d5db]">{c.juego}</td>
                                  <td className="p-3">
                                    {puedeVerAdmin ? (
                                      <select
                                        value={borrador.condicion}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "condicion",
                                            e.target.value as CondicionCarta
                                          )
                                        }
                                        className="bg-[#121316] border border-[#2e323c] rounded px-2 py-1 text-xs text-white"
                                      >
                                        {CONDICIONES_ES.map((cond) => (
                                          <option key={cond} value={cond}>
                                            {cond}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      c.condicion
                                    )}
                                  </td>
                                  <td className="p-3 font-bold text-[#e5b54f]">
                                    {puedeVerAdmin ? (
                                      <input
                                        type="number"
                                        min={0}
                                        step="0.5"
                                        value={borrador.precio}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "precio",
                                            e.target.valueAsNumber
                                          )
                                        }
                                        className="w-20 bg-[#121316] border border-[#2e323c] rounded px-2 py-1 text-xs text-[#e5b54f]"
                                      />
                                    ) : (
                                      `S/. ${c.precio.toFixed(2)}`
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    {puedeVerAdmin ? (
                                      <input
                                        type="number"
                                        min={0}
                                        value={borrador.miraflores}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "miraflores",
                                            e.target.valueAsNumber
                                          )
                                        }
                                        className="w-14 bg-[#121316] border border-[#2e323c] rounded px-2 py-1 text-xs text-center text-white"
                                      />
                                    ) : (
                                      c.miraflores
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    {puedeVerAdmin ? (
                                      <input
                                        type="number"
                                        min={0}
                                        value={borrador.lince}
                                        onChange={(e) =>
                                          editarBorradorCarta(
                                            c.id,
                                            "lince",
                                            e.target.valueAsNumber
                                          )
                                        }
                                        className="w-14 bg-[#121316] border border-[#2e323c] rounded px-2 py-1 text-xs text-center text-white"
                                      />
                                    ) : (
                                      c.lince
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
                                        onClick={() => solicitarGuardarFilaCartaAdmin(c.id)}
                                        className={`px-3 py-1 rounded text-xs font-bold transition ${
                                          hayCambios
                                            ? "bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316]"
                                            : "bg-[#121316] text-[#4b5563] border border-[#262932] cursor-not-allowed"
                                        }`}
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
                  </div>
                )}

                {tabGestion === "torneos_admin" && (
                  <div className="space-y-5">
                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5 space-y-4">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Publicar Torneo, Flyer o Video (TikTok &amp; Facebook)
                        </h2>
                        <p className="text-xs text-[#9ca3af]">
                          Puedes pegar un enlace de video de TikTok y/o un enlace o código{" "}
                          <code>&lt;iframe&gt;</code> de Facebook para actualizar el Inicio al
                          instante.
                        </p>
                      </div>

                      <form
                        onSubmit={publicarTorneoRedes}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs"
                      >
                        <input
                          type="text"
                          placeholder="Título (ej. Gran Torneo Skirmish Riftbound)"
                          value={torneoTituloInput}
                          onChange={(e) => setTorneoTituloInput(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Día y hora (ej. Sábado • 10:00 PM)"
                          value={torneoFechaInput}
                          onChange={(e) => setTorneoFechaInput(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={torneoSedeInput}
                            onChange={(e) =>
                              setTorneoSedeInput(
                                e.target.value as "Miraflores" | "Lince" | "Ambas"
                              )
                            }
                            className="bg-[#121316] border border-[#2e323c] rounded-lg px-2.5 py-2 text-white"
                          >
                            <option value="Miraflores">Miraflores</option>
                            <option value="Lince">Lince</option>
                            <option value="Ambas">Ambas Sedes</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Juego (Riftbound / Magic / Pokémon)"
                            value={torneoJuegoInput}
                            onChange={(e) => setTorneoJuegoInput(e.target.value)}
                            className="bg-[#121316] border border-[#2e323c] rounded-lg px-2.5 py-2 text-white"
                          />
                        </div>
                        <input
                          type="url"
                          placeholder="Enlace TikTok (opcional: https://www.tiktok.com/@intitechcoleccionables/video/...)"
                          value={torneoTiktokInput}
                          onChange={(e) => setTorneoTiktokInput(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white md:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="Enlace o <iframe> de Facebook (opcional: actualiza la Cartelera Oficial del Inicio)"
                          value={torneoFacebookInput}
                          onChange={(e) => setTorneoFacebookInput(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white md:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="Descripción breve, inscripción o premios"
                          value={torneoDescInput}
                          onChange={(e) => setTorneoDescInput(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white md:col-span-2"
                        />
                        <button
                          type="submit"
                          className="bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold rounded-lg px-4 py-2 transition"
                        >
                          + Publicar en Inicio y Torneos
                        </button>
                      </form>

                      {errorTorneoAdmin && (
                        <p className="text-red-400 text-xs">{errorTorneoAdmin}</p>
                      )}
                      {avisoTorneoAdmin && (
                        <p className="text-[#4ade80] text-xs">{avisoTorneoAdmin}</p>
                      )}
                    </div>

                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5 space-y-3">
                      <h3 className="text-sm font-bold text-white">
                        Publicaciones Activas ({torneosNoticias.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {torneosNoticias.map((t) => (
                          <div
                            key={t.id}
                            className="bg-[#121316] border border-[#262932] rounded-xl p-4 flex justify-between items-start gap-3 text-xs"
                          >
                            <div className="space-y-1 min-w-0">
                              <span className="text-[11px] font-bold text-[#e5b54f]">
                                {t.fechaEvento} • {t.sede} ({t.juego})
                              </span>
                              <h4 className="text-sm font-bold text-white">{t.titulo}</h4>
                              <p className="text-[#9ca3af]">{t.descripcion}</p>
                              <div className="flex flex-wrap gap-3 pt-1">
                                {t.tiktokUrl && (
                                  <a
                                    href={t.tiktokUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[11px] text-[#e5b54f] underline"
                                  >
                                    TikTok vinculado
                                  </a>
                                )}
                                {t.facebookEmbed && (
                                  <span className="text-[11px] text-[#60a5fa] font-semibold">
                                    Post Facebook vinculado
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => eliminarTorneoRedes(t.id)}
                              className="px-2.5 py-1 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] shrink-0"
                            >
                              Eliminar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tabGestion === "reportes" && (
                  <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Resumen Operativo y Comisiones
                        </h2>
                        <p className="text-xs text-[#9ca3af]">
                          Exporta el historial semanal de custodias en formato CSV para Excel.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={exportarCsvSemanal}
                        className="px-4 py-2 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs"
                      >
                        Descargar Reporte Semanal (.CSV)
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-[#121316] border border-[#262932] rounded-xl p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Valor Inventario (Miraflores + Lince)
                        </span>
                        <span className="text-2xl font-extrabold text-[#e5b54f] mt-1 block">
                          S/. {valorTotalInventario.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-[#121316] border border-[#262932] rounded-xl p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Comisiones Cobradas Totales
                        </span>
                        <span className="text-2xl font-extrabold text-[#4ade80] mt-1 block">
                          S/. {comisionesTotalesPagadas.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-[#121316] border border-[#262932] rounded-xl p-4">
                        <span className="text-xs text-[#9ca3af] block">
                          Custodias Registradas (7 días)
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
                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5 space-y-4">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Crear Nueva Cuenta de Trabajador / Admin (Sin Correo)
                        </h2>
                        <p className="text-xs text-[#9ca3af]">
                          Cada trabajador entra con su usuario (ej. IntiNato, IntiJorge) y contraseña.
                        </p>
                      </div>

                      <form
                        onSubmit={crearCuentaDesdeAdmin}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs"
                      >
                        <input
                          type="text"
                          placeholder="Usuario (ej. IntiSofia)"
                          value={nuevoUsuarioStaff}
                          onChange={(e) => setNuevoUsuarioStaff(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Nombre visible"
                          value={nuevoNombreStaff}
                          onChange={(e) => setNuevoNombreStaff(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Contraseña inicial"
                          value={nuevoPasswordStaff}
                          onChange={(e) => setNuevoPasswordStaff(e.target.value)}
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        />
                        <select
                          value={nuevoRolStaff}
                          onChange={(e) =>
                            setNuevoRolStaff(e.target.value as "trabajador" | "admin")
                          }
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        >
                          <option value="trabajador">Trabajador</option>
                          <option value="admin">Administrador</option>
                        </select>
                        <select
                          value={nuevaSedeStaff}
                          onChange={(e) =>
                            setNuevaSedeStaff(e.target.value as "Miraflores" | "Lince")
                          }
                          className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                        >
                          <option value="Miraflores">Sede Miraflores</option>
                          <option value="Lince">Sede Lince</option>
                        </select>
                        <button
                          type="submit"
                          className="bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold rounded-lg px-4 py-2 transition"
                        >
                          + Crear Usuario
                        </button>
                      </form>

                      {errorCuentaAdmin && (
                        <p className="text-red-400 text-xs">{errorCuentaAdmin}</p>
                      )}
                      {avisoCuentaAdmin && (
                        <p className="text-[#4ade80] text-xs">{avisoCuentaAdmin}</p>
                      )}
                    </div>

                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-5">
                      <h3 className="text-sm font-bold text-white mb-3">
                        Cuentas del Equipo ({cuentasStaff.length})
                      </h3>
                      <div className="overflow-x-auto border border-[#262932] rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#121316] text-[#9ca3af] border-b border-[#262932]">
                            <tr>
                              <th className="p-3">Usuario</th>
                              <th className="p-3">Nombre</th>
                              <th className="p-3">Rol</th>
                              <th className="p-3">Sede</th>
                              <th className="p-3">Contraseña</th>
                              <th className="p-3">Estado</th>
                              <th className="p-3">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#23262f]">
                            {cuentasStaff.map((acc) => (
                              <tr key={acc.id} className="hover:bg-[#1e2128]">
                                <td className="p-3 font-mono font-bold text-[#e5b54f]">
                                  {acc.usuario}
                                </td>
                                <td className="p-3 text-white">{acc.nombre}</td>
                                <td className="p-3 uppercase text-[11px]">{acc.rol}</td>
                                <td className="p-3">{acc.sede}</td>
                                <td className="p-3 font-mono text-[#d1d5db]">
                                  {acc.password}
                                </td>
                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      acc.activo
                                        ? "bg-[#1a3a2a] text-[#4ade80]"
                                        : "bg-red-950 text-red-300"
                                    }`}
                                  >
                                    {acc.activo ? "ACTIVA" : "SUSPENDIDA"}
                                  </span>
                                </td>
                                <td className="p-3 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nueva = window.prompt(
                                        `Nueva contraseña para ${acc.usuario}:`,
                                        acc.password
                                      );
                                      if (nueva && nueva.trim()) {
                                        cambiarClaveCuentaAdmin(acc.id, nueva.trim());
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] text-[11px]"
                                  >
                                    Cambiar Clave
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => alternarEstadoCuentaAdmin(acc.id)}
                                    className="px-2.5 py-1 rounded bg-[#121316] border border-[#2e323c] text-[#9ca3af] hover:text-white text-[11px]"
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
                  </div>
                )}
              </>
            )}
          </main>
        </>
      ) : (
        /* ==============================================================
           VISTA PÚBLICA (MANTIENE SESIÓN DE STAFF Y CLIENTE)
           ============================================================== */
        <>
          <header className="bg-[#0e1014]/95 backdrop-blur-md border-b border-[#23262f] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setVistaPublica("inicio")}
                className="text-left"
              >
                <EmblemaIntiTech />
              </button>

              <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-semibold text-[#a3aab8]">
                <button
                  type="button"
                  onClick={() => setVistaPublica("inicio")}
                  className={`transition ${
                    vistaPublica === "inicio"
                      ? "text-[#e5b54f] font-bold"
                      : "hover:text-white"
                  }`}
                >
                  Inicio
                </button>
                <button
                  type="button"
                  onClick={() => setVistaPublica("tienda")}
                  className={`transition ${
                    vistaPublica === "tienda"
                      ? "text-[#e5b54f] font-bold"
                      : "hover:text-white"
                  }`}
                >
                  Catálogo
                </button>
                <button
                  type="button"
                  onClick={() => setVistaPublica("torneos")}
                  className={`transition ${
                    vistaPublica === "torneos"
                      ? "text-[#e5b54f] font-bold"
                      : "hover:text-white"
                  }`}
                >
                  Torneos &amp; Redes
                </button>
                <button
                  type="button"
                  onClick={() => setVistaPublica("sedes")}
                  className={`transition ${
                    vistaPublica === "sedes"
                      ? "text-[#e5b54f] font-bold"
                      : "hover:text-white"
                  }`}
                >
                  Sedes
                </button>
                <button
                  type="button"
                  onClick={() => setVistaPublica("custodia_stock")}
                  className={`transition ${
                    vistaPublica === "custodia_stock"
                      ? "text-[#e5b54f] font-bold"
                      : "hover:text-white"
                  }`}
                >
                  Deja tu Carta
                </button>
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
                {usuarioCliente && !cuentaActiva && (
                  <div className="flex items-center gap-2 bg-[#162920] border border-[#4ade80]/40 rounded-lg px-2.5 py-1.5 text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-[#4ade80] shrink-0" />
                    <button
                      type="button"
                      onClick={() => abrirMiCuenta("resumen")}
                      className="text-white font-semibold max-w-[140px] truncate hover:text-[#4ade80]"
                      title={usuarioCliente.email || "Mi Cuenta"}
                    >
                      {clienteNombrePerfil.trim() || usuarioCliente.email}
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirMiCuenta("custodias")}
                      className="text-[#4ade80] font-bold hover:underline shrink-0"
                    >
                      ({historialCliente.length})
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionCliente}
                      className="text-[#9ca3af] hover:text-white shrink-0"
                    >
                      Salir
                    </button>
                  </div>
                )}

                <a
                  href={WHATSAPP_GENERAL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#163826] border border-[#25d366]/50 hover:bg-[#1e4d34] text-xs font-extrabold text-[#4ade80] transition"
                >
                  WhatsApp
                </a>

                <a
                  href={FACEBOOK_OFICIAL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171b26] border border-[#2c3852] hover:border-[#60a5fa] text-xs font-bold text-[#93c5fd] transition"
                >
                  Facebook
                </a>

                <a
                  href={TIKTOK_OFICIAL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171920] border border-[#2f333f] hover:border-[#d4a23c]/60 text-xs font-bold text-[#e5b54f] transition"
                >
                  TikTok
                </a>

                {puedeVerStaff && cuentaActiva ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVistaPublica("panel")}
                      className="px-3.5 py-2 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs transition"
                    >
                      Panel ({cuentaActiva.usuario})
                    </button>
                    <button
                      type="button"
                      onClick={cerrarSesionStaff}
                      className="px-2.5 py-2 rounded-lg bg-[#181a1f] border border-[#2e323c] text-[#9ca3af] hover:text-white text-xs transition"
                    >
                      Salir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorLogin("");
                      setModalLoginOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#252219] border border-[#d4a23c]/50 hover:bg-[#332d1f] text-[#e5b54f] font-bold text-xs transition"
                  >
                    Acceso Staff / Admin
                  </button>
                )}
              </div>
            </div>
          </header>

          {vistaPublica === "inicio" ? (
            <main className="flex-1">
              <section className="relative overflow-hidden border-b border-[#22252e] bg-[radial-gradient(ellipse_at_top_left,_rgba(212,162,60,0.18),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(34,197,94,0.10),_transparent_55%)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1a1812] border border-[#d4a23c]/40 text-[11px] font-extrabold tracking-widest uppercase text-[#f0c75e]">
                      <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-ping" />
                      Comunidad Activa • Miraflores &amp; Lince
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.05]">
                      TU ARENA DE{" "}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f5d061] via-[#d4a23c] to-[#f59e0b]">
                        CARTAS, TORNEOS
                      </span>{" "}
                      Y COLECCIONABLES.
                    </h1>

                    <p className="text-sm sm:text-base text-[#b4bcc8] max-w-2xl leading-relaxed">
                      Vive los mejores torneos semanales de{" "}
                      <strong className="text-white">Riftbound TCG</strong>,{" "}
                      <strong className="text-white">Magic: The Gathering</strong> y{" "}
                      <strong className="text-white">Pokémon TCG</strong>. Consulta
                      singles, reserva directo por WhatsApp y sigue nuestras partidas
                      en TikTok y Facebook.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById("seccion-catalogo-inicio");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#e5b54f] to-[#c9932c] hover:brightness-110 text-[#121316] font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(212,162,60,0.35)] transition"
                      >
                        Explorar Cartas &amp; Stock
                      </button>

                      <a
                        href={WHATSAPP_GENERAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-3.5 rounded-xl bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/50 text-[#4ade80] font-extrabold text-xs sm:text-sm flex items-center gap-2 transition"
                      >
                        WhatsApp Directo
                      </a>

                      <a
                        href={TIKTOK_OFICIAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-3.5 rounded-xl bg-[#16181f] hover:bg-[#1f222c] border border-[#323746] text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                      >
                        TikTok Oficial
                      </a>

                      <a
                        href={FACEBOOK_OFICIAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-3.5 rounded-xl bg-[#161c29] hover:bg-[#1d2536] border border-[#2e3c59] text-[#93c5fd] font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                      >
                        Facebook Oficial
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById("seccion-custodia-boveda");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="px-4 py-3.5 rounded-xl bg-transparent hover:bg-[#181a20] border border-[#2a2e39] text-[#9ca3af] hover:text-[#e5b54f] font-semibold text-xs transition"
                      >
                        Deja tu Carta
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-3 max-w-xl">
                      <div className="bg-[#13151a]/90 border border-[#252934] rounded-xl p-3.5">
                        <span className="text-xl sm:text-2xl font-black text-[#e5b54f] block">
                          2 Sedes
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Miraflores &amp; Lince
                        </span>
                      </div>
                      <div className="bg-[#13151a]/90 border border-[#252934] rounded-xl p-3.5">
                        <span className="text-xl sm:text-2xl font-black text-[#4ade80] block">
                          {cartas.length}+
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Singles en Vitrina
                        </span>
                      </div>
                      <div className="bg-[#13151a]/90 border border-[#252934] rounded-xl p-3.5">
                        <span className="text-xl sm:text-2xl font-black text-white block">
                          4+ Días
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          Torneos por Semana
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    {videoDestacadoHero && (
                      <div className="bg-[#14161c] border border-[#d4a23c]/40 rounded-2xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-[#282112] border border-[#d4a23c]/50 text-[10px] font-black uppercase tracking-wider text-[#f3d078]">
                            Destacado en TikTok
                          </span>
                          <span className="text-[11px] font-semibold text-[#9ca3af]">
                            {videoDestacadoHero.fechaEvento}
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-extrabold text-white">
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

              <div className="bg-[#14161c] border-b border-[#23262f] py-3 px-4 overflow-x-auto">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 text-[11px] font-extrabold uppercase tracking-widest text-[#9ca3af] whitespace-nowrap">
                  <span className="text-[#e5b54f]">RIFTBOUND SKIRMISH</span>
                  <span>•</span>
                  <span className="text-white">COMMANDER NIGHT MTG</span>
                  <span>•</span>
                  <span className="text-[#4ade80]">LIGA PLAY! POKÉMON TCG</span>
                  <span>•</span>
                  <span className="text-[#e5b54f]">MAZOS PRECONS LISTOS</span>
                  <span>•</span>
                  <span className="text-white">INTERCAMBIOS &amp; SINGLES</span>
                </div>
              </div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
                {errorDb && (
                  <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                    {errorDb}
                  </div>
                )}

                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-[#13161e] border border-[#262e40] rounded-2xl p-6">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182236] border border-[#3b82f6]/40 text-[10px] font-extrabold uppercase tracking-widest text-[#93c5fd]">
                      Cartelera Oficial • Facebook
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                      {publicacionFacebookActiva
                        ? publicacionFacebookActiva.titulo
                        : "COMUNICADOS, FLYERS Y EVENTOS EN FACEBOOK"}
                    </h2>

                    <p className="text-xs sm:text-sm text-[#b4bcc8] leading-relaxed">
                      {publicacionFacebookActiva
                        ? publicacionFacebookActiva.descripcion
                        : "Revisa nuestros anuncios oficiales, cronogramas de torneos, mesas abiertas y novedades recién publicadas en nuestra página de Facebook."}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="bg-[#0e1015] border border-[#232836] rounded-xl p-3.5 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-[#e5b54f]">
                          Sede Miraflores
                        </span>
                        <p className="text-xs font-bold text-white">
                          {CONFIG_SEDES.Miraflores.direccion}
                        </p>
                        <p className="text-[11px] text-[#9ca3af]">
                          {CONFIG_SEDES.Miraflores.horario}
                        </p>
                      </div>
                      <div className="bg-[#0e1015] border border-[#232836] rounded-xl p-3.5 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-[#4ade80]">
                          Sede Lince
                        </span>
                        <p className="text-xs font-bold text-white">
                          {CONFIG_SEDES.Lince.direccion}
                        </p>
                        <p className="text-[11px] text-[#9ca3af]">
                          {CONFIG_SEDES.Lince.horario}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={FACEBOOK_OFICIAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] text-white font-extrabold text-xs transition"
                      >
                        Ir a la Página de Facebook
                      </a>
                      <a
                        href={WHATSAPP_GENERAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/50 text-[#4ade80] font-extrabold text-xs transition"
                      >
                        Escribir por WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setVistaPublica("torneos")}
                        className="px-4 py-2.5 rounded-xl bg-[#1a1d26] border border-[#2e3446] hover:border-[#d4a23c]/50 text-xs font-bold text-[#e5b54f] transition"
                      >
                        Ver Todos los Torneos
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <ReproductorFacebook entrada={facebookEmbedParaInicio} />
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#e5b54f]">
                        @intitechcoleccionables
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                        TORNEOS, CLIPS &amp; NOTICIAS DE LA COMUNIDAD
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {["todos", "Riftbound", "Magic", "Pokémon"].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setFiltroJuegoArena(tag)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize border transition ${
                            filtroJuegoArena === tag
                              ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                              : "bg-[#14161c] border-[#262932] text-[#9ca3af] hover:text-white"
                          }`}
                        >
                          {tag === "todos" ? "Todos los Eventos" : tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                    {torneosFiltradosArena.map((item) => (
                      <article
                        key={item.id}
                        className="bg-[#14161c] border border-[#262a36] hover:border-[#d4a23c]/60 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-lg transition"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#242015] border border-[#d4a23c]/40 text-[10px] font-extrabold uppercase tracking-wider text-[#e5b54f]">
                              {item.juego}
                            </span>
                            <span className="text-[11px] font-bold text-[#4ade80]">
                              Sede: {item.sede}
                            </span>
                          </div>

                          <h3 className="text-lg font-extrabold text-white leading-snug">
                            {item.titulo}
                          </h3>

                          <p className="text-xs font-semibold text-[#d4a23c]">
                            {item.fechaEvento}
                          </p>

                          <p className="text-xs text-[#9ca3af] leading-relaxed">
                            {item.descripcion}
                          </p>
                        </div>

                        {item.tiktokUrl ? (
                          <ReproductorTikTok url={item.tiktokUrl} />
                        ) : item.facebookEmbed ? (
                          <ReproductorFacebook entrada={item.facebookEmbed} />
                        ) : (
                          <div className="rounded-xl bg-[#0e1014] border border-[#23262f] p-4 flex items-center justify-between gap-3">
                            <span className="text-[11px] text-[#9ca3af]">
                              Inscripciones abiertas en mostrador
                            </span>
                            <button
                              type="button"
                              onClick={() => setVistaPublica("sedes")}
                              className="px-3 py-1.5 rounded-lg bg-[#252219] border border-[#d4a23c]/50 text-[#e5b54f] text-[11px] font-bold shrink-0"
                            >
                              Ver Sede
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>

                <section
                  id="seccion-catalogo-inicio"
                  className="bg-[#14161c] border border-[#262a36] rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#e5b54f]">
                        Vitrina en Tiempo Real
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                        BUSCADOR DE CARTAS Y STOCK EN SEDES
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setVistaPublica("tienda")}
                      className="text-xs font-bold text-[#e5b54f] hover:underline self-start sm:self-auto"
                    >
                      Ver catálogo completo ({cartas.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <input
                      type="text"
                      placeholder="Buscar carta o expansión (ej. Sol Ring, Cyclonic Rift, Charizard)..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-6 bg-[#0e1014] border border-[#2c303c] rounded-xl px-4 py-2.5 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#d4a23c]"
                    />
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2c303c] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    >
                      <option value="todos">Juego: Todos</option>
                      <option value="Magic">Magic: The Gathering</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-3 bg-[#0e1014] border border-[#2c303c] rounded-xl px-3.5 py-2.5 text-xs text-white"
                    >
                      <option value="todas">Sede: Miraflores y Lince</option>
                      <option value="Miraflores">Solo Miraflores</option>
                      <option value="Lince">Solo Lince</option>
                    </select>
                  </div>

                  {cargandoDb ? (
                    <div className="text-center py-8 text-xs text-[#9ca3af]">
                      Cargando cartas disponibles...
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                      {cartasFiltradas.slice(0, 9).map((c) => (
                        <div
                          key={c.id}
                          onClick={() => setCartaDetalleModal(c)}
                          className="bg-[#0e1014] border border-[#242834] hover:border-[#d4a23c]/70 rounded-xl p-3.5 flex items-center gap-3.5 cursor-pointer transition group"
                        >
                          <ImagenCartaOficial carta={c} compacta />

                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#e5b54f] block truncate">
                              {c.juego} • {c.condicion}
                            </span>
                            <h3 className="text-sm font-bold text-white truncate group-hover:text-[#f3d078]">
                              {c.nombre}
                            </h3>
                            <p className="text-[11px] text-[#9ca3af] truncate">
                              {c.expansion}
                            </p>
                            <div className="flex items-center gap-1.5 pt-1 text-[10px] flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  c.miraflores > 0
                                    ? "bg-[#163024] text-[#4ade80]"
                                    : "bg-[#1a1c22] text-[#6b7280]"
                                }`}
                              >
                                Mir: {c.miraflores}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  c.lince > 0
                                    ? "bg-[#163024] text-[#4ade80]"
                                    : "bg-[#1a1c22] text-[#6b7280]"
                                }`}
                              >
                                Lin: {c.lince}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-sm font-black text-[#e5b54f]">
                                S/. {c.precio.toFixed(2)}
                              </span>
                              <span className="text-[10px] text-[#4ade80] font-semibold">
                                Reservar
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section
                  id="seccion-custodia-boveda"
                  className="bg-gradient-to-r from-[#14161c] via-[#181713] to-[#14161c] border border-[#2e2b20] rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#d4a23c]">
                        Servicio en Sede y Entre Sedes • Miraflores &amp; Lince
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-white">
                        Deja tu Carta &amp; Rastreo con Ticket QR
                      </h2>
                      <p className="text-xs text-[#9ca3af]">
                        Registra una entrega en la misma sede o traslado entre sedes y obtén tu
                        código QR al instante.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setTabModuloPublico("consultar")}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                          tabModuloPublico === "consultar"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#0e1014] text-[#9ca3af] border border-[#2a2e39]"
                        }`}
                      >
                        Rastrear Ticket
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorCustodia("");
                          setCodigoGeneradoPaso1("");
                          setIdCustodiaPaso1(null);
                          setTabModuloPublico("preregistro");
                        }}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                          tabModuloPublico === "preregistro"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#0e1014] text-[#9ca3af] border border-[#2a2e39]"
                        }`}
                      >
                        Deja tu Carta
                      </button>
                      {usuarioCliente && (
                        <button
                          type="button"
                          onClick={() => abrirMiCuenta("custodias")}
                          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#162920] border border-[#4ade80]/40 text-[#4ade80] transition hover:bg-[#1e3a2d]"
                        >
                          Mi Cuenta ({historialCliente.length})
                        </button>
                      )}
                    </div>
                  </div>

                  {tabModuloPublico === "consultar" ? (
                    <div className="space-y-4 pt-2 border-t border-[#26251e]">
                      <div className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
                        <input
                          type="text"
                          placeholder="Ej. CUST-2001"
                          value={codigoConsulta}
                          onChange={(e) => setCodigoConsulta(e.target.value)}
                          className="flex-1 bg-[#0e1014] border border-[#2e323c] rounded-xl px-4 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-[#d4a23c]"
                        />
                        <span className="px-4 py-2 rounded-xl bg-[#252219] border border-[#d4a23c]/40 text-xs font-bold text-[#e5b54f] text-center">
                          Consulta en Vivo
                        </span>
                      </div>

                      {custodiaMatch && infoPaqueteSeguimiento ? (
                        <div className="bg-[#0e1014] border border-[#262932] rounded-xl p-5 space-y-4">
                          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-5">
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                              <div className="bg-white p-2 rounded-lg shrink-0">
                                <QRCodeSVG
                                  value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                    custodiaMatch.codigo
                                  )}`}
                                  size={124}
                                  bgColor="#ffffff"
                                  fgColor="#000000"
                                />
                              </div>

                              <div className="space-y-1 text-center sm:text-left">
                                <span className="text-xs font-mono font-bold text-[#e5b54f]">
                                  #{custodiaMatch.codigo}
                                </span>
                                <h3 className="text-base font-bold text-white">
                                  {infoPaqueteSeguimiento.textoLimpio}
                                </h3>
                                <p className="text-xs text-[#9ca3af]">
                                  Sede Origen:{" "}
                                  <strong className="text-white">{custodiaMatch.origen}</strong> →
                                  Sede Destino:{" "}
                                  <strong className="text-white">{custodiaMatch.destino}</strong>
                                </p>
                                <p className="text-xs text-[#9ca3af]">
                                  Recoge: {custodiaMatch.comprador}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const link = `${origenAppUrl}/?pedido=${encodeURIComponent(
                                      custodiaMatch.codigo
                                    )}`;
                                    navigator.clipboard?.writeText(link);
                                  }}
                                  className="mt-1 inline-block px-3 py-1 rounded bg-[#252219] border border-[#d4a23c]/40 text-[11px] font-bold text-[#e5b54f]"
                                >
                                  Copiar enlace del Ticket QR
                                </button>
                              </div>
                            </div>

                            <span
                              className={`px-3 py-1 rounded text-[11px] font-bold uppercase border shrink-0 ${badgeEstadoTabla(
                                custodiaMatch.estado
                              )}`}
                            >
                              {custodiaMatch.estado}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                            {ESTADOS_CUSTODIA.map((paso, idx) => {
                              const completado = idx <= indiceEstadoActual;
                              return (
                                <div
                                  key={paso}
                                  className={`p-2 rounded-lg border text-center text-[10px] font-semibold ${
                                    completado
                                      ? "bg-[#252219] border-[#d4a23c]/60 text-[#f3d078]"
                                      : "bg-[#14161c] border-[#23262f] text-[#6b7280]"
                                  }`}
                                >
                                  {paso}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#6b7280]">
                          Ingresa un código CUST-XXXX válido para visualizar el ticket QR y el
                          estado de entrega.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {renderFormularioCustodiaDosPasos("bg-[#0e1014]", false)}
                      {ultimoCodigoCustodia && (
                        <p className="text-[#4ade80] text-xs pt-1">
                          Ticket registrado: <strong>{ultimoCodigoCustodia}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </section>
              </div>
            </main>
          ) : (
            <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
              {errorDb && (
                <div className="p-3.5 rounded-lg bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
                  {errorDb}
                </div>
              )}

              {vistaPublica === "mi_cuenta" && (
                <section className="space-y-5">
                  {!usuarioCliente ? (
                    <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-6 space-y-4">
                      <div>
                        <h1 className="text-xl font-extrabold text-white">
                          Mi Cuenta — Inti Tech Coleccionables
                        </h1>
                        <p className="text-xs text-[#9ca3af]">
                          Inicia sesión con Google o tu correo para ver tu resumen, custodias y
                          preferencias.
                        </p>
                      </div>
                      {renderAccesoClienteBox("bg-[#121316]")}
                    </div>
                  ) : (
                    <>
                      {/* CABECERA MI CUENTA */}
                      <div className="bg-gradient-to-r from-[#161920] via-[#1a1813] to-[#161920] border border-[#2f2c22] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-[#252219] border border-[#d4a23c]/60 flex items-center justify-center text-[#e5b54f] font-black text-base shrink-0">
                            {(clienteNombrePerfil.trim() || usuarioCliente.email || "IT")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h1 className="text-lg sm:text-xl font-black text-white">
                                {clienteNombrePerfil.trim() || usuarioCliente.email}
                              </h1>
                              <span className="px-2 py-0.5 rounded bg-[#121316] border border-[#d4a23c]/40 font-mono text-[10px] font-bold text-[#e5b54f]">
                                {codigoIdCliente}
                              </span>
                            </div>
                            <p className="text-xs text-[#9ca3af]">
                              {usuarioCliente.email} • Acceso vía{" "}
                              <strong className="text-[#d1d5db]">
                                {modoAccesoCliente === "google" ? "Google" : "Correo"}
                              </strong>{" "}
                              • Sede preferida:{" "}
                              <strong className="text-[#4ade80]">
                                {clienteSedePreferida}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorCustodia("");
                              setCodigoGeneradoPaso1("");
                              setIdCustodiaPaso1(null);
                              setOrigenCustodia(clienteSedePreferida);
                              setVistaPublica("custodia_stock");
                              setTabModuloPublico("preregistro");
                            }}
                            className="px-4 py-2 rounded-xl bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs transition"
                          >
                            + Dejar nueva carta
                          </button>
                          <button
                            type="button"
                            onClick={cerrarSesionCliente}
                            className="px-3.5 py-2 rounded-xl bg-[#121316] border border-[#2e323c] text-[#9ca3af] hover:text-white text-xs font-semibold transition"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      </div>

                      {/* PESTAÑAS MI CUENTA */}
                      <div className="flex items-center gap-2 flex-wrap border-b border-[#262932] pb-3">
                        {(
                          [
                            { id: "resumen", label: "Resumen" },
                            {
                              id: "custodias",
                              label: `Mis Custodias (${historialCliente.length})`,
                            },
                            { id: "compras", label: "Compras y Reservas" },
                            { id: "perfil", label: "Datos de Perfil" },
                            { id: "seguridad", label: "Seguridad" },
                          ] as { id: TabMiCuenta; label: string }[]
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setTabMiCuenta(tab.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                              tabMiCuenta === tab.id
                                ? "bg-[#252219] text-[#e5b54f] border border-[#d4a23c]/50"
                                : "text-[#9ca3af] hover:text-white hover:bg-[#1a1c22]"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {/* TAB 1: RESUMEN */}
                      {tabMiCuenta === "resumen" && (
                        <div className="space-y-5">
                          {custodiasListasCliente.length > 0 && (
                            <div className="bg-[#162920] border border-[#4ade80]/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="space-y-1">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4ade80] block">
                                  Listo para recoger en sede
                                </span>
                                <h2 className="text-sm sm:text-base font-bold text-white">
                                  Tienes {custodiasListasCliente.length} envío(s) listo(s) para
                                  recoger
                                </h2>
                                <p className="text-xs text-[#d1d5db]">
                                  Último código:{" "}
                                  <strong className="font-mono text-[#e5b54f]">
                                    #{custodiasListasCliente[0].codigo}
                                  </strong>{" "}
                                  en sede{" "}
                                  <strong>{custodiasListasCliente[0].destino}</strong> (
                                  {CONFIG_SEDES[custodiasListasCliente[0].destino].direccion})
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setQrCustodiaModal(custodiasListasCliente[0])}
                                className="px-4 py-2.5 rounded-xl bg-[#4ade80] hover:brightness-110 text-[#0c1a12] font-extrabold text-xs shrink-0"
                              >
                                Ver Ticket QR
                              </button>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-4">
                              <span className="text-xs text-[#9ca3af] block">
                                Custodias activas
                              </span>
                              <span className="text-3xl font-black text-[#e5b54f] mt-1 block">
                                {custodiasActivasCliente.length}
                              </span>
                            </div>
                            <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-4">
                              <span className="text-xs text-[#9ca3af] block">
                                Listas para recoger
                              </span>
                              <span className="text-3xl font-black text-[#4ade80] mt-1 block">
                                {custodiasListasCliente.length}
                              </span>
                            </div>
                            <div className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-4">
                              <span className="text-xs text-[#9ca3af] block">
                                Total histórico de envíos
                              </span>
                              <span className="text-3xl font-black text-white mt-1 block">
                                {historialCliente.length}
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-5 space-y-3">
                            <h3 className="text-sm font-bold text-white">Accesos rápidos</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setErrorCustodia("");
                                  setCodigoGeneradoPaso1("");
                                  setIdCustodiaPaso1(null);
                                  setOrigenCustodia(clienteSedePreferida);
                                  setVistaPublica("custodia_stock");
                                  setTabModuloPublico("preregistro");
                                }}
                                className="p-4 rounded-xl bg-[#121316] border border-[#2e323c] hover:border-[#d4a23c]/60 text-left space-y-1 transition"
                              >
                                <span className="text-xs font-extrabold text-[#e5b54f] block">
                                  Registrar nueva carta / paquete
                                </span>
                                <span className="text-[11px] text-[#9ca3af] block">
                                  Genera tu código CUST-XXXX y QR en 2 pasos.
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setVistaPublica("tienda")}
                                className="p-4 rounded-xl bg-[#121316] border border-[#2e323c] hover:border-[#d4a23c]/60 text-left space-y-1 transition"
                              >
                                <span className="text-xs font-extrabold text-white block">
                                  Ir al catálogo de singles
                                </span>
                                <span className="text-[11px] text-[#9ca3af] block">
                                  Revisa stock en Miraflores y Lince.
                                </span>
                              </button>
                              <a
                                href={construirUrlWhatsapp(
                                  CONFIG_SEDES[clienteSedePreferida].whatsapp,
                                  `Hola Inti Tech ${clienteSedePreferida}, soy ${
                                    clienteNombrePerfil.trim() || usuarioCliente.email
                                  } (${codigoIdCliente}). Quisiera hacer una consulta.`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="p-4 rounded-xl bg-[#163826] border border-[#25d366]/40 hover:bg-[#1e4d34] text-left space-y-1 transition"
                              >
                                <span className="text-xs font-extrabold text-[#4ade80] block">
                                  Consultar por WhatsApp
                                </span>
                                <span className="text-[11px] text-[#d1d5db] block">
                                  Atención directa de sede {clienteSedePreferida}.
                                </span>
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 2: MIS CUSTODIAS */}
                      {tabMiCuenta === "custodias" && (
                        <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <h2 className="text-base font-bold text-white">
                                Historial de Custodias
                              </h2>
                              <p className="text-xs text-[#9ca3af]">
                                Todos los paquetes registrados con tu cuenta {usuarioCliente.email}.
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {(
                                [
                                  { id: "todas", label: `Todas (${historialCliente.length})` },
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
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                                    filtroCustodiasCliente === f.id
                                      ? "bg-[#252219] border-[#d4a23c] text-[#e5b54f]"
                                      : "bg-[#121316] border-[#2e323c] text-[#9ca3af] hover:text-white"
                                  }`}
                                >
                                  {f.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {historialClienteFiltrado.length === 0 ? (
                            <div className="bg-[#121316] border border-[#262932] rounded-xl p-8 text-center space-y-3">
                              <p className="text-xs text-[#9ca3af]">
                                No hay custodias en este filtro todavía.
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setOrigenCustodia(clienteSedePreferida);
                                  setVistaPublica("custodia_stock");
                                  setTabModuloPublico("preregistro");
                                }}
                                className="px-4 py-2 rounded-lg bg-[#d4a23c] text-[#121316] font-extrabold text-xs"
                              >
                                Registrar mi primera custodia
                              </button>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {historialClienteFiltrado.map((item) => {
                                const det = analizarDetallePaquete(item.detalleCarta);
                                const linkSeguimiento = `${origenAppUrl}/?pedido=${encodeURIComponent(
                                  item.codigo
                                )}`;
                                return (
                                  <div
                                    key={item.id}
                                    className="bg-[#121316] border border-[#262932] rounded-xl p-4 flex flex-col justify-between gap-3 text-xs"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="flex items-start gap-3 min-w-0">
                                        {item.fotoUrl ? (
                                          <img
                                            src={item.fotoUrl}
                                            alt={item.codigo}
                                            onClick={() =>
                                              setFotoModalUrl(item.fotoUrl || null)
                                            }
                                            className="w-12 h-14 object-cover rounded-lg border border-[#d4a23c]/50 cursor-pointer shrink-0"
                                          />
                                        ) : (
                                          <div className="w-12 h-14 rounded-lg bg-[#181a1f] border border-[#2a2d35] flex items-center justify-center text-[9px] text-[#6b7280] shrink-0">
                                            Sin foto
                                          </div>
                                        )}
                                        <div className="space-y-1 min-w-0">
                                          <span className="font-mono font-bold text-[#e5b54f] block">
                                            #{item.codigo}
                                          </span>
                                          <p className="font-bold text-white truncate">
                                            {det.textoLimpio}
                                          </p>
                                          <p className="text-[11px] text-[#9ca3af]">
                                            {item.origen} → {item.destino}
                                          </p>
                                          <p className="text-[10px] text-[#6b7280]">
                                            Recoge: {item.comprador} •{" "}
                                            {new Date(item.fechaRegistro).toLocaleDateString(
                                              "es-PE"
                                            )}
                                          </p>
                                        </div>
                                      </div>
                                      <span
                                        className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border shrink-0 ${badgeEstadoTabla(
                                          item.estado
                                        )}`}
                                      >
                                        {item.estado}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#23262f]">
                                      <button
                                        type="button"
                                        onClick={() => setQrCustodiaModal(item)}
                                        className="px-3 py-1.5 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-[11px]"
                                      >
                                        Ver QR
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          navigator.clipboard?.writeText(linkSeguimiento)
                                        }
                                        className="px-3 py-1.5 rounded-lg bg-[#252219] border border-[#d4a23c]/40 text-[#e5b54f] font-bold text-[11px]"
                                      >
                                        Copiar enlace
                                      </button>
                                      <a
                                        href={construirUrlWhatsapp(
                                          CONFIG_SEDES[item.destino].whatsapp,
                                          `Hola Inti Tech ${item.destino}, consulto por mi custodia #${item.codigo} (${det.textoLimpio}) en estado "${item.estado}".`
                                        )}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-3 py-1.5 rounded-lg bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-bold text-[11px]"
                                      >
                                        WhatsApp
                                      </a>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 3: COMPRAS Y RESERVAS */}
                      {tabMiCuenta === "compras" && (
                        <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-6 text-center space-y-3">
                          <span className="inline-block px-3 py-1 rounded-full bg-[#252219] border border-[#d4a23c]/40 text-[10px] font-extrabold uppercase tracking-wider text-[#e5b54f]">
                            Próximamente conectado a pedidos
                          </span>
                          <h2 className="text-base font-bold text-white">
                            Aún no tienes compras o reservas registradas
                          </h2>
                          <p className="text-xs text-[#9ca3af] max-w-md mx-auto">
                            Por ahora las reservas de singles y productos se coordinan directo por
                            WhatsApp desde el catálogo. Pronto aparecerán aquí con su estado.
                          </p>
                          <div className="flex justify-center gap-2.5 pt-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setVistaPublica("tienda")}
                              className="px-4 py-2 rounded-xl bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs"
                            >
                              Explorar Catálogo
                            </button>
                            <a
                              href={WHATSAPP_GENERAL_URL}
                              target="_blank"
                              rel="noreferrer"
                              className="px-4 py-2 rounded-xl bg-[#163826] border border-[#25d366]/40 text-[#4ade80] font-extrabold text-xs"
                            >
                              Consultar pedido por WhatsApp
                            </a>
                          </div>
                        </div>
                      )}

                      {/* TAB 4: DATOS DE PERFIL */}
                      {tabMiCuenta === "perfil" && (
                        <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-6 max-w-xl space-y-4">
                          <div>
                            <h2 className="text-base font-bold text-white">
                              Datos de Perfil
                            </h2>
                            <p className="text-xs text-[#9ca3af]">
                              Guarda tu sede preferida y WhatsApp para agilizar tus futuros envíos
                              en Deja tu Carta.
                            </p>
                          </div>

                          <form onSubmit={guardarPerfilCliente} className="space-y-3 text-xs">
                            <div>
                              <label className="block text-[#9ca3af] mb-1">
                                Correo electrónico (no editable)
                              </label>
                              <input
                                type="email"
                                value={usuarioCliente.email || ""}
                                disabled
                                className="w-full bg-[#121316]/60 border border-[#262932] rounded-xl px-3.5 py-2.5 text-[#9ca3af] cursor-not-allowed"
                              />
                            </div>

                            <div>
                              <label className="block text-[#9ca3af] mb-1">
                                Nombre completo
                              </label>
                              <input
                                type="text"
                                placeholder="Tu nombre y apellido"
                                value={clienteNombrePerfil}
                                onChange={(e) => setClienteNombrePerfil(e.target.value)}
                                className="w-full bg-[#121316] border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                              />
                            </div>

                            <div>
                              <label className="block text-[#9ca3af] mb-1">
                                Número de WhatsApp
                              </label>
                              <input
                                type="text"
                                placeholder="Ej. 989826899"
                                value={clienteWhatsappPerfil}
                                onChange={(e) => setClienteWhatsappPerfil(e.target.value)}
                                className="w-full bg-[#121316] border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                              />
                            </div>

                            <div>
                              <label className="block text-[#9ca3af] mb-1">
                                Sede preferida
                              </label>
                              <select
                                value={clienteSedePreferida}
                                onChange={(e) =>
                                  setClienteSedePreferida(
                                    e.target.value as "Miraflores" | "Lince"
                                  )
                                }
                                className="w-full bg-[#121316] border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                              >
                                <option value="Miraflores">
                                  Sede Miraflores ({CONFIG_SEDES.Miraflores.direccion})
                                </option>
                                <option value="Lince">
                                  Sede Lince ({CONFIG_SEDES.Lince.direccion})
                                </option>
                              </select>
                            </div>

                            {errorPerfilCliente && (
                              <p className="text-red-400 text-xs">{errorPerfilCliente}</p>
                            )}
                            {avisoPerfilCliente && (
                              <p className="text-[#4ade80] text-xs">{avisoPerfilCliente}</p>
                            )}

                            <button
                              type="submit"
                              disabled={guardandoPerfilCliente}
                              className="px-5 py-2.5 rounded-xl bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold transition"
                            >
                              {guardandoPerfilCliente ? "Guardando..." : "Guardar Perfil"}
                            </button>
                          </form>
                        </div>
                      )}

                      {/* TAB 5: SEGURIDAD */}
                      {tabMiCuenta === "seguridad" && (
                        <div className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-6 max-w-xl space-y-4">
                          <div>
                            <h2 className="text-base font-bold text-white">Seguridad</h2>
                            <p className="text-xs text-[#9ca3af]">
                              Método de acceso actual:{" "}
                              <strong className="text-white">
                                {modoAccesoCliente === "google"
                                  ? "Cuenta de Google"
                                  : "Correo y contraseña"}
                              </strong>
                            </p>
                          </div>

                          {modoAccesoCliente === "google" ? (
                            <div className="bg-[#121316] border border-[#2c3852] rounded-xl p-4 text-xs text-[#d1d5db] leading-relaxed">
                              Iniciaste sesión con <strong>Google</strong>; tu contraseña y
                              verificación en 2 pasos se gestionan directamente desde tu cuenta de
                              Google.
                            </div>
                          ) : (
                            <form onSubmit={cambiarClaveCliente} className="space-y-3 text-xs">
                              <div>
                                <label className="block text-[#9ca3af] mb-1">
                                  Nueva contraseña (mínimo 6 caracteres)
                                </label>
                                <input
                                  type="password"
                                  value={clienteNuevaClave}
                                  onChange={(e) => setClienteNuevaClave(e.target.value)}
                                  className="w-full bg-[#121316] border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                                />
                              </div>
                              <div>
                                <label className="block text-[#9ca3af] mb-1">
                                  Confirmar nueva contraseña
                                </label>
                                <input
                                  type="password"
                                  value={clienteConfirmarClave}
                                  onChange={(e) => setClienteConfirmarClave(e.target.value)}
                                  className="w-full bg-[#121316] border border-[#2e323c] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                                />
                              </div>

                              {errorClaveCliente && (
                                <p className="text-red-400 text-xs">{errorClaveCliente}</p>
                              )}
                              {avisoClaveCliente && (
                                <p className="text-[#4ade80] text-xs">{avisoClaveCliente}</p>
                              )}

                              <button
                                type="submit"
                                disabled={guardandoClaveCliente}
                                className="px-5 py-2.5 rounded-xl bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold transition"
                              >
                                {guardandoClaveCliente
                                  ? "Actualizando..."
                                  : "Cambiar contraseña"}
                              </button>
                            </form>
                          )}

                          <div className="pt-3 border-t border-[#262932]">
                            <button
                              type="button"
                              onClick={cerrarSesionCliente}
                              className="px-4 py-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 hover:text-white text-xs font-bold transition"
                            >
                              Cerrar sesión en este dispositivo
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </section>
              )}

              {vistaPublica === "tienda" && (
                <section className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h1 className="text-xl font-extrabold text-white">
                        Catálogo de Cartas Singles ({cartasFiltradas.length})
                      </h1>
                      <p className="text-xs text-[#9ca3af]">
                        Haz clic en cualquier carta para ampliarla y reservarla directo por WhatsApp
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <input
                      type="text"
                      placeholder="Buscar carta o expansión..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="md:col-span-6 bg-[#121316] border border-[#2e323c] rounded-lg px-3.5 py-2 text-xs text-white placeholder-[#6b7280]"
                    />
                    <select
                      value={juegoFiltro}
                      onChange={(e) => setJuegoFiltro(e.target.value)}
                      className="md:col-span-3 bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="todos">Juego: Todos</option>
                      <option value="Magic">Magic: The Gathering</option>
                      <option value="Pokémon">Pokémon</option>
                    </select>
                    <select
                      value={sedeFiltroPublico}
                      onChange={(e) => setSedeFiltroPublico(e.target.value)}
                      className="md:col-span-3 bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="todas">Sede: Ambas (Miraflores y Lince)</option>
                      <option value="Miraflores">Solo Miraflores</option>
                      <option value="Lince">Solo Lince</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cartasFiltradas.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setCartaDetalleModal(c)}
                        className="bg-[#121316] border border-[#262932] hover:border-[#d4a23c]/60 rounded-xl p-3.5 flex items-center gap-3.5 cursor-pointer transition group"
                      >
                        <ImagenCartaOficial carta={c} compacta />

                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-[#e5b54f] block truncate">
                            {c.juego} • {c.condicion}
                          </span>
                          <h3 className="text-sm font-bold text-white truncate group-hover:text-[#f3d078]">
                            {c.nombre}
                          </h3>
                          <p className="text-[11px] text-[#9ca3af] truncate">{c.expansion}</p>
                          <div className="flex items-center gap-1.5 pt-1 text-[10px] flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                c.miraflores > 0
                                  ? "bg-[#1a3a2a] text-[#4ade80]"
                                  : "bg-[#1c1f26] text-[#6b7280]"
                              }`}
                            >
                              Mir: {c.miraflores}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                c.lince > 0
                                  ? "bg-[#1a3a2a] text-[#4ade80]"
                                  : "bg-[#1c1f26] text-[#6b7280]"
                              }`}
                            >
                              Lin: {c.lince}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-sm font-extrabold text-[#e5b54f]">
                              S/. {c.precio.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-[#4ade80] font-semibold">
                              Ver y Reservar
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {vistaPublica === "torneos" && (
                <section className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h1 className="text-xl font-extrabold text-white">
                        Torneos, Noticias &amp; Redes Oficiales
                      </h1>
                      <p className="text-xs text-[#9ca3af]">
                        Eventos semanales, clips de TikTok y anuncios de Facebook
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={WHATSAPP_GENERAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-lg bg-[#163826] border border-[#25d366]/50 text-xs font-extrabold text-[#4ade80]"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={FACEBOOK_OFICIAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-lg bg-[#162238] border border-[#3b82f6]/40 text-xs font-bold text-[#93c5fd]"
                      >
                        Facebook Oficial
                      </a>
                      <a
                        href={TIKTOK_OFICIAL_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-lg bg-[#252219] border border-[#d4a23c]/50 text-xs font-bold text-[#e5b54f]"
                      >
                        TikTok Oficial
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                    {torneosNoticias.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#121316] border border-[#262932] rounded-xl p-4 space-y-3"
                      >
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-[#e5b54f] uppercase">
                            {item.fechaEvento} • {item.sede}
                          </span>
                          <h3 className="text-base font-bold text-white">{item.titulo}</h3>
                          <p className="text-xs text-[#9ca3af]">{item.descripcion}</p>
                        </div>

                        {item.tiktokUrl && <ReproductorTikTok url={item.tiktokUrl} />}
                        {item.facebookEmbed && (
                          <ReproductorFacebook entrada={item.facebookEmbed} />
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {vistaPublica === "sedes" && (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(["Miraflores", "Lince"] as const).map((sedeKey) => {
                    const info = CONFIG_SEDES[sedeKey];
                    return (
                      <div
                        key={sedeKey}
                        className="bg-[#181a1f] border border-[#2a2d35] rounded-2xl p-6 space-y-4 flex flex-col justify-between"
                      >
                        <div className="space-y-2.5">
                          <span className="inline-block px-2.5 py-0.5 rounded bg-[#252219] border border-[#d4a23c]/40 text-[10px] font-extrabold uppercase tracking-wider text-[#e5b54f]">
                            Sede Oficial • Lima
                          </span>
                          <h2 className="text-xl font-black text-white">
                            Inti Tech {sedeKey}
                          </h2>
                          <div className="space-y-1.5 text-xs text-[#d1d5db] pt-1">
                            <p>
                              <strong className="text-white">Dirección:</strong>{" "}
                              {info.direccion}
                            </p>
                            <p className="text-[#9ca3af] text-[11px]">
                              Ref.: {info.referencia}
                            </p>
                            <p>
                              <strong className="text-white">Horario:</strong>{" "}
                              {info.horario}
                            </p>
                            <p>
                              <strong className="text-white">WhatsApp:</strong>{" "}
                              {info.whatsappVisible}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-2">
                          <a
                            href={construirUrlWhatsapp(
                              info.whatsapp,
                              `Hola Inti Tech ${sedeKey}, quisiera consultar por torneos y cartas disponibles en su sede de ${info.direccion}.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="py-2.5 px-3 rounded-xl bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/40 text-[#4ade80] font-extrabold text-xs text-center transition"
                          >
                            WhatsApp Sede
                          </a>
                          <a
                            href={info.mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="py-2.5 px-3 rounded-xl bg-[#252219] hover:bg-[#332d1f] border border-[#d4a23c]/50 text-[#e5b54f] font-extrabold text-xs text-center transition"
                          >
                            Google Maps
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              {vistaPublica === "custodia_stock" && (
                <section className="bg-[#181a1f] border border-[#2a2d35] rounded-xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-white">
                        Deja tu Carta
                      </h2>
                      <p className="text-xs text-[#9ca3af]">
                        Entrega segura de cartas en sede o entre Miraflores y Lince con seguimiento
                        en vivo por código QR.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setTabModuloPublico("consultar")}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                          tabModuloPublico === "consultar"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#121316] text-[#9ca3af] border border-[#2e323c]"
                        }`}
                      >
                        Consultar Ticket QR
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorCustodia("");
                          setCodigoGeneradoPaso1("");
                          setIdCustodiaPaso1(null);
                          setTabModuloPublico("preregistro");
                        }}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                          tabModuloPublico === "preregistro"
                            ? "bg-[#d4a23c] text-[#121316]"
                            : "bg-[#121316] text-[#9ca3af] border border-[#2e323c]"
                        }`}
                      >
                        Deja tu Carta
                      </button>
                      {usuarioCliente && (
                        <button
                          type="button"
                          onClick={() => abrirMiCuenta("custodias")}
                          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#162920] border border-[#4ade80]/40 text-[#4ade80] transition hover:bg-[#1e3a2d]"
                        >
                          Mi Cuenta ({historialCliente.length})
                        </button>
                      )}
                    </div>
                  </div>

                  {tabModuloPublico === "consultar" ? (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
                        <input
                          type="text"
                          placeholder="Ingresa código (ej. CUST-2001)"
                          value={codigoConsulta}
                          onChange={(e) => setCodigoConsulta(e.target.value)}
                          className="flex-1 bg-[#121316] border border-[#2e323c] rounded-lg px-3.5 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-[#d4a23c]"
                        />
                        <span className="px-4 py-2 rounded-lg bg-[#252219] border border-[#d4a23c]/40 text-xs font-bold text-[#e5b54f] text-center">
                          Seguimiento Activo
                        </span>
                      </div>

                      {custodiaMatch && infoPaqueteSeguimiento ? (
                        <div className="bg-[#121316] border border-[#262932] rounded-xl p-5 space-y-4">
                          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-5">
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                              <div className="bg-white p-2 rounded-lg shrink-0">
                                <QRCodeSVG
                                  value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                                    custodiaMatch.codigo
                                  )}`}
                                  size={124}
                                  bgColor="#ffffff"
                                  fgColor="#000000"
                                />
                              </div>

                              <div className="space-y-1 text-center sm:text-left">
                                <span className="text-xs font-mono font-bold text-[#e5b54f]">
                                  #{custodiaMatch.codigo}
                                </span>
                                <h3 className="text-base font-bold text-white">
                                  {infoPaqueteSeguimiento.textoLimpio}
                                </h3>
                                <p className="text-xs text-[#9ca3af]">
                                  Sede Origen:{" "}
                                  <strong className="text-white">{custodiaMatch.origen}</strong> →
                                  Sede Destino:{" "}
                                  <strong className="text-white">{custodiaMatch.destino}</strong>
                                </p>
                                <p className="text-xs text-[#9ca3af]">
                                  Recoge: {custodiaMatch.comprador}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const link = `${origenAppUrl}/?pedido=${encodeURIComponent(
                                      custodiaMatch.codigo
                                    )}`;
                                    navigator.clipboard?.writeText(link);
                                  }}
                                  className="mt-1 inline-block px-3 py-1 rounded bg-[#252219] border border-[#d4a23c]/40 text-[11px] font-bold text-[#e5b54f]"
                                >
                                  Copiar enlace del Ticket QR
                                </button>
                              </div>
                            </div>

                            <span
                              className={`px-3 py-1 rounded text-[11px] font-bold uppercase border shrink-0 ${badgeEstadoTabla(
                                custodiaMatch.estado
                              )}`}
                            >
                              {custodiaMatch.estado}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                            {ESTADOS_CUSTODIA.map((paso, idx) => {
                              const completado = idx <= indiceEstadoActual;
                              return (
                                <div
                                  key={paso}
                                  className={`p-2 rounded-lg border text-center text-[10px] font-semibold ${
                                    completado
                                      ? "bg-[#252219] border-[#d4a23c]/60 text-[#f3d078]"
                                      : "bg-[#181a1f] border-[#262932] text-[#6b7280]"
                                  }`}
                                >
                                  {paso}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#6b7280]">
                          Ingresa un código CUST-XXXX válido para ver su QR y estado.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {renderFormularioCustodiaDosPasos("bg-[#121316]", false)}
                      {ultimoCodigoCustodia && (
                        <p className="text-[#4ade80] text-xs pt-1">
                          Ticket registrado: <strong>{ultimoCodigoCustodia}</strong>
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

      {/* ==============================================================
         FOOTER
         ============================================================== */}
      <footer className="bg-[#0e1014] border-t border-[#23262f] py-5 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#9ca3af]">
          <span>
            © 2026 INTI TECH COLECCIONABLES — Calle Sor Tita 136 Of. 307 (Miraflores) • Jr. Emilio Althaus 138 Sótano (Lince).
          </span>
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href={WHATSAPP_GENERAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#4ade80] transition"
            >
              WhatsApp +51 989 826 899
            </a>
            <span>•</span>
            <a
              href={FACEBOOK_OFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#93c5fd] transition"
            >
              Facebook Oficial
            </a>
            <span>•</span>
            <a
              href={TIKTOK_OFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#e5b54f] transition"
            >
              TikTok @intitechcoleccionables
            </a>
          </div>
        </div>
      </footer>

      {/* ==============================================================
         MODALES COMPARTIDOS
         ============================================================== */}
      {qrCustodiaModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setQrCustodiaModal(null)}
        >
          <div
            className="bg-[#181a1f] border border-[#d4a23c]/50 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-[#e5b54f]">
                TICKET #{qrCustodiaModal.codigo}
              </span>
              <button
                type="button"
                onClick={() => setQrCustodiaModal(null)}
                className="text-xs text-[#9ca3af] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="bg-white p-3 rounded-xl inline-block mx-auto">
              <QRCodeSVG
                value={`${origenAppUrl}/?pedido=${encodeURIComponent(
                  qrCustodiaModal.codigo
                )}`}
                size={180}
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>

            <div className="space-y-1 text-xs">
              <p className="font-bold text-white">
                {analizarDetallePaquete(qrCustodiaModal.detalleCarta).textoLimpio}
              </p>
              <p className="text-[#9ca3af]">
                {qrCustodiaModal.origen} → {qrCustodiaModal.destino}
              </p>
              <span
                className={`inline-block mt-1 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${badgeEstadoTabla(
                  qrCustodiaModal.estado
                )}`}
              >
                {qrCustodiaModal.estado}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const link = `${origenAppUrl}/?pedido=${encodeURIComponent(
                    qrCustodiaModal.codigo
                  )}`;
                  navigator.clipboard?.writeText(link);
                }}
                className="py-2 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs"
              >
                Copiar enlace
              </button>
              <button
                type="button"
                onClick={() => setQrCustodiaModal(null)}
                className="py-2 rounded-lg bg-[#121316] border border-[#2e323c] text-[#9ca3af] hover:text-white text-xs font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalLoginOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalLoginOpen(false)}
        >
          <div
            className="bg-[#181a1f] border border-[#d4a23c]/50 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Iniciar Sesión Staff / Admin
                </h3>
                <p className="text-[11px] text-[#9ca3af]">
                  Ingresa con tu usuario asignado (sin correo).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalLoginOpen(false)}
                className="text-xs text-[#9ca3af] hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={iniciarSesionStaff} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#9ca3af] mb-1">Usuario</label>
                <input
                  type="text"
                  placeholder="Ej. IntiNato, Cesartech, Gibrantech"
                  value={usuarioLogin}
                  onChange={(e) => setUsuarioLogin(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                />
              </div>

              <div>
                <label className="block text-[#9ca3af] mb-1">Contraseña</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={passwordLogin}
                  onChange={(e) => setPasswordLogin(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4a23c]"
                />
              </div>

              {errorLogin && <p className="text-red-400 text-xs">{errorLogin}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold transition"
              >
                Entrar al Panel
              </button>
            </form>
          </div>
        </div>
      )}

      {modalPerfilOpen && cuentaActiva && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setModalPerfilOpen(false)}
        >
          <div
            className="bg-[#181a1f] border border-[#d4a23c]/50 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Mi Perfil ({cuentaActiva.usuario})
                </h3>
                <p className="text-[11px] text-[#9ca3af]">
                  Actualiza tu foto de perfil, sede o contraseña.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalPerfilOpen(false)}
                className="text-xs text-[#9ca3af] hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={guardarCambiosPerfil} className="space-y-3 text-xs">
              <div className="flex items-center gap-4 bg-[#121316] border border-[#262932] rounded-xl p-3">
                {perfilAvatarDraft ? (
                  <img
                    src={perfilAvatarDraft}
                    alt="Avatar"
                    className="w-14 h-14 rounded-full object-cover border border-[#d4a23c]"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#252219] border border-[#d4a23c]/50 flex items-center justify-center text-[#e5b54f] font-extrabold text-base">
                    {cuentaActiva.usuario.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="block font-semibold text-white">
                    Cambiar Foto de Perfil
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={manejarFotoPerfil}
                    className="text-[11px] text-[#e5b54f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9ca3af] mb-1">Nombre visible</label>
                  <input
                    type="text"
                    value={perfilNombreDraft}
                    onChange={(e) => setPerfilNombreDraft(e.target.value)}
                    className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#9ca3af] mb-1">Sede habitual</label>
                  <select
                    value={perfilSedeDraft}
                    onChange={(e) =>
                      setPerfilSedeDraft(e.target.value as "Miraflores" | "Lince")
                    }
                    className="w-full bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Miraflores">Miraflores</option>
                    <option value="Lince">Lince</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[#262932] pt-3 space-y-2">
                <p className="text-[11px] font-bold text-[#e5b54f]">
                  Cambiar Contraseña (opcional)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="password"
                    placeholder="Nueva contraseña"
                    value={nuevaClavePerfil}
                    onChange={(e) => setNuevaClavePerfil(e.target.value)}
                    className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    type="password"
                    placeholder="Repetir nueva contraseña"
                    value={confirmarClavePerfil}
                    onChange={(e) => setConfirmarClavePerfil(e.target.value)}
                    className="bg-[#121316] border border-[#2e323c] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              {errorPerfil && <p className="text-red-400 text-xs">{errorPerfil}</p>}
              {avisoPerfil && <p className="text-[#4ade80] text-xs">{avisoPerfil}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold transition"
              >
                Guardar Cambios de Perfil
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
            className="bg-[#181a1f] border border-[#2e323c] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-white">
                Registrar Nueva Custodia (Generar QR)
              </h3>
              <button
                type="button"
                onClick={() => setModalNuevaCustodiaStaff(false)}
                className="text-xs text-[#9ca3af] hover:text-white"
              >
                ✕ Cerrar
              </button>
            </div>

            {renderFormularioCustodiaDosPasos("bg-[#121316]", true)}
          </div>
        </div>
      )}

      {cartaDetalleModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setCartaDetalleModal(null)}
        >
          <div
            className="bg-[#181a1f] border border-[#2e323c] rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-3">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full">
                <ImagenCartaOficial carta={cartaDetalleModal} />
                <div className="space-y-2.5 flex-1 text-center sm:text-left">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#e5b54f] block">
                    {cartaDetalleModal.juego} • {cartaDetalleModal.rareza}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    {cartaDetalleModal.nombre}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9ca3af]">
                    {cartaDetalleModal.expansion} • {cartaDetalleModal.idioma}
                  </p>
                  <div>
                    <span className="inline-block px-3 py-1 rounded-lg bg-[#121316] border border-[#2a2e39] text-xs text-[#d1d5db]">
                      Estado: {cartaDetalleModal.condicion}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartaDetalleModal(null)}
                className="text-sm text-[#9ca3af] hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#121316] border border-[#262932] rounded-xl p-4 flex items-center justify-between">
              <span className="text-xs sm:text-sm text-[#9ca3af]">Precio en tienda</span>
              <span className="text-xl sm:text-2xl font-black text-[#e5b54f]">
                S/. {cartaDetalleModal.precio.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#121316] border border-[#262932] rounded-xl p-3.5 space-y-2.5">
                <div>
                  <span className="text-[#9ca3af] block">Sede Miraflores</span>
                  <span className="font-bold text-white text-sm mt-0.5 block">
                    {cartaDetalleModal.miraflores} unidad(es)
                  </span>
                </div>
                <a
                  href={construirUrlWhatsapp(
                    CONFIG_SEDES.Miraflores.whatsapp,
                    `Hola Inti Tech Miraflores (${CONFIG_SEDES.Miraflores.direccion}), me interesa reservar la carta "${cartaDetalleModal.nombre}" (${cartaDetalleModal.expansion}) publicada a S/. ${cartaDetalleModal.precio.toFixed(2)}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full py-2 px-3 rounded-lg bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/40 text-[#4ade80] font-bold text-xs text-center transition"
                >
                  Reservar Miraflores
                </a>
              </div>

              <div className="bg-[#121316] border border-[#262932] rounded-xl p-3.5 space-y-2.5">
                <div>
                  <span className="text-[#9ca3af] block">Sede Lince</span>
                  <span className="font-bold text-white text-sm mt-0.5 block">
                    {cartaDetalleModal.lince} unidad(es)
                  </span>
                </div>
                <a
                  href={construirUrlWhatsapp(
                    CONFIG_SEDES.Lince.whatsapp,
                    `Hola Inti Tech Lince (${CONFIG_SEDES.Lince.direccion}), me interesa reservar la carta "${cartaDetalleModal.nombre}" (${cartaDetalleModal.expansion}) publicada a S/. ${cartaDetalleModal.precio.toFixed(2)}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full py-2 px-3 rounded-lg bg-[#163826] hover:bg-[#1e4d34] border border-[#25d366]/40 text-[#4ade80] font-bold text-xs text-center transition"
                >
                  Reservar Lince
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmacion && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#181a1f] border border-[#d4a23c]/50 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-extrabold text-white">Confirmar operación</h3>
            <p className="text-xs text-[#d1d5db] leading-relaxed">{confirmacion.detalle}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={() => setConfirmacion(null)}
                className="px-4 py-2 rounded-lg bg-[#121316] border border-[#2e323c] text-xs font-semibold text-[#9ca3af] hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={ejecutandoConfirmacion}
                onClick={ejecutarConfirmacion}
                className="px-4 py-2 rounded-lg bg-[#d4a23c] hover:bg-[#e5b54f] text-[#121316] font-extrabold text-xs"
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
            className="bg-[#181a1f] border border-[#2e323c] rounded-2xl p-4 max-w-2xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-[#e5b54f]">Evidencia Fotográfica</span>
              <button
                type="button"
                onClick={() => setFotoModalUrl(null)}
                className="text-xs text-[#9ca3af] hover:text-white"
              >
                Cerrar ✕
              </button>
            </div>
            <img
              src={fotoModalUrl}
              alt="Evidencia ampliada"
              className="w-full max-h-[75vh] object-contain rounded-lg bg-[#0c0d10]"
            />
          </div>
        </div>
      )}
    </div>
  );
}