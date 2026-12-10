"use client";

import type { ChoiceHint } from "@/engine/engine";
import type { Campaign, MapPin, ZoneMap } from "@/engine/types";
import type { MediaMap } from "@/lib/media-types";
import { useEffect, useLayoutEffect, useRef, type Ref } from "react";
import { GameIcon, type IconName } from "./GameIcon";
import { MediaView } from "./MediaView";

const PIN_ICON: Record<Exclude<MapPin["kind"], "perso">, IconName> = {
  lieu: "door",
  objet: "look",
  sortie: "exit",
};

/** « Le Chaudron Fêlé » → « Carte du Chaudron Fêlé », « La forêt » → « Carte de la forêt ». */
function mapName(title: string) {
  const m = /^(Le|La|Les|L’|L')\s*(.*)$/.exec(title);
  if (!m) return `Carte de ${title}`;
  const of = { Le: "du ", La: "de la ", Les: "des " }[m[1]] ?? "de l’";
  return `Carte ${of}${m[2]}`;
}

/** Le décor de la carte (ou, tant que l'illustration n'existe pas, un fond de brume avec le nom de la zone). */
function MapBackdrop({ map, media }: { map: ZoneMap; media: MediaMap }) {
  return media[map.image] ? (
    <MediaView className="zmap__image" media={media} image={map.image} alt="" />
  ) : (
    <div className="zmap__image zmap__image--empty" aria-hidden="true">
      <span className="zmap__ph-title">{map.title}</span>
      <span className="zmap__ph-note">Carte à venir</span>
    </div>
  );
}

/**
 * Petite carte, en bas à droite pendant le récit : on voit où l'on est (et, en petits points, ce qu'on peut y faire).
 * Un clic ouvre la grande carte ; pendant un choix imposé, elle reste visible mais fermée.
 */
export function MiniMap({
  map,
  media,
  here,
  dots,
  onOpen,
  artRef,
  hidden,
}: {
  map: ZoneMap;
  media: MediaMap;
  here?: MapPin;
  dots: MapPin[];
  /** Cachée pendant que la grande carte est ouverte (mais toujours là : la grande en part et s'y réduit). */
  hidden?: boolean;
  /** Absent : un choix imposé, la carte s'ouvrira après. */
  onOpen?: () => void;
  /** Pour mesurer l'image de la petite carte : la grande part de là en s'ouvrant. */
  artRef?: Ref<HTMLSpanElement>;
}) {
  return (
    <button
      type="button"
      className={`minimap${onOpen ? "" : " is-locked"}${hidden ? " is-hidden" : ""}`}
      onClick={onOpen}
      aria-disabled={!onOpen}
      aria-label={
        onOpen
          ? `Voir la carte : ${map.title}`
          : `${map.title} : la carte s’ouvrira après ce choix`
      }
      title={onOpen ? "Voir la carte" : "La carte s’ouvrira après ce choix"}
    >
      {/* Au-dessus de l'image : son nom, et « agrandir ». */}
      <span className="minimap__head">
        <GameIcon name="map" />
        <span className="minimap__name">{mapName(map.title)}</span>
        {onOpen ? <GameIcon name="expand" className="minimap__expand" /> : null}
      </span>
      <span className="minimap__art" ref={artRef}>
        <MapBackdrop map={map} media={media} />
        {dots.map((p) =>
          p.id === here?.id ? null : (
            <span
              key={p.id}
              className="minimap__dot"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-hidden="true"
            />
          ),
        )}
        {here ? (
          <span
            className="minimap__here"
            style={{ left: `${here.x}%`, top: `${here.y}%` }}
            aria-hidden="true"
          />
        ) : null}
      </span>
    </button>
  );
}

/**
 * La grande carte : elle prend la place du récit. Chaque pastille est un choix : un personnage à qui parler,
 * un lieu où aller, un objet à examiner, une sortie. Les nouveautés brillent, ce qui est déjà vu pâlit.
 */
export function MapView({
  campaign,
  map,
  media,
  pins,
  hints,
  here,
  onPin,
  from,
  shrinkTo,
  onShrunk,
}: {
  campaign: Campaign;
  map: ZoneMap;
  media: MediaMap;
  pins: MapPin[];
  hints: Map<string, ChoiceHint>;
  /** La pastille du lieu où se trouve le groupe (« Vous êtes ici »). */
  here?: MapPin;
  onPin: (id: string) => void;
  /** La place de la petite carte à l'écran : la grande en part et grandit jusqu'à sa place. */
  from?: DOMRect;
  /** On la referme : elle se réduit jusqu'à la petite carte (`shrinkTo`), puis `onShrunk`. */
  shrinkTo?: DOMRect;
  onShrunk?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // La petite carte grandit jusqu'à la grande (même image, même cadrage) ; les pastilles arrivent ensuite.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    if (!to.width) return;
    const k = from.width / to.width;
    const anim = el.animate(
      [
        { transformOrigin: "0 0", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${k})`, borderRadius: `${14 / k}px` },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 650, easing: "cubic-bezier(0.65, 0, 0.25, 1)" },
    );
    // Annulée au démontage : sinon (React en mode strict relance l'effet) la seconde mesure tombe sur la carte déjà
    // réduite par la première animation, et la carte ne grandit plus du tout.
    return () => anim.cancel();
    // Seulement à l'ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Le chemin inverse : les pastilles s'éteignent, la carte rétrécit et file se ranger dans la petite.
  useEffect(() => {
    const el = ref.current;
    if (!el || !shrinkTo) return;
    const at = el.getBoundingClientRect();
    if (!at.width || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onShrunk?.();
      return;
    }
    const k = shrinkTo.width / at.width;
    const anim = el.animate(
      [
        { transformOrigin: "0 0", transform: "none" },
        { transformOrigin: "0 0", transform: `translate(${shrinkTo.left - at.left}px, ${shrinkTo.top - at.top}px) scale(${k})`, borderRadius: `${14 / k}px` },
      ],
      { duration: 520, delay: 120, easing: "cubic-bezier(0.55, 0, 0.35, 1)", fill: "forwards" },
    );
    anim.onfinish = () => onShrunk?.();
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shrinkTo]);
  return (
    // Une feuille de parchemin : la peinture s'y estompe vers les bords, les pastilles sont posées sur le dessin.
    <div ref={ref} className={`zmap${from ? " zmap--grow" : ""}${shrinkTo ? " is-shrinking" : ""}`} role="group" aria-label={map.title}>
      <div className="zmap__art">
        <MapBackdrop map={map} media={media} />
        {pins.map((pin) => {
          const npc = pin.npc ? campaign.npcs[pin.npc] : undefined;
          const hint = hints.get(pin.id);
          const isHere = pin.id === here?.id;
          // Un repère plus loin sur le chemin : on le voit, on ne le clique pas.
          if (pin.marker)
            return (
              <span
                key={pin.id}
                className={`zmap__pin zmap__pin--marker${isHere ? " is-here" : ""}`}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              >
                <span className="zmap__dot" aria-hidden="true" />
                <span className="zmap__label">{pin.label}</span>
                {isHere ? (
                  <span className="zmap__here">Vous êtes ici</span>
                ) : null}
              </span>
            );
          return (
            <button
              key={pin.id}
              type="button"
              className={[
                "zmap__pin",
                `zmap__pin--${pin.kind}`,
                hint === "new" ? "is-new" : "",
                hint === "seen" ? "is-seen" : "",
                isHere ? "is-here" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                {
                  left: `${pin.x}%`,
                  top: `${pin.y}%`,
                  ...(npc ? { "--npc": npc.color } : {}),
                } as React.CSSProperties
              }
              onClick={() => onPin(pin.id)}
              aria-label={`${pin.label}${isHere ? " (vous êtes ici)" : ""}${hint === "new" ? " (nouveau)" : ""}`}
            >
              <span className="zmap__dot" aria-hidden="true">
                {npc ? (
                  npc.portrait && media[npc.portrait] ? (
                    <MediaView
                      className="zmap__face"
                      media={media}
                      image={npc.portrait}
                      alt=""
                    />
                  ) : (
                    <span className="zmap__initial">
                      {npc.name
                        .replace(/^(le |la |l’|l')/i, "")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )
                ) : (
                  <GameIcon
                    name={PIN_ICON[pin.kind === "perso" ? "lieu" : pin.kind]}
                  />
                )}
              </span>
              <span className="zmap__label">
                {pin.label}
                {pin.check ? <span className="zmap__die"> · 🎲</span> : null}
              </span>
              {isHere ? (
                <span className="zmap__here">Vous êtes ici</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
