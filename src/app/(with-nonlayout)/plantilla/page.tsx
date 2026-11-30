"use client";

import { useMemo, useState } from "react";
import { useGetSquadQuery } from "src/slices/api/apiSlice";
import "./plantilla.scss";
import { RootState } from "src/slices";
import { useSelector } from "react-redux";
import NavbarNoLayout from "src/components/NavBarNoLayout/NavBarNoLayout";

export interface SquadPlayer {
  id: number;
  name: string;
  position: string;
  number: number;
  age: number;
  birthdate: string;
  photo: string;
}

export interface ClubTechnicalStaff {
  id: number;
  name: string;
  position: string;
  abbr: string;
  age: number;
  birthdate: string;
  photo: string;
}

const SquadPage = () => {
  const user = useSelector((state: RootState) => state.AuthUser.user);
  const { data, isLoading, isError } = useGetSquadQuery();

  const { players = [], technicalStaff = [] } = data || {};

  const [search, setSearch] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("Todos");

  const positions = useMemo(() => {
    const unique = [
      ...new Set(players.map(player => player.position).filter(Boolean)),
    ];

    return ["Todos", ...unique];
  }, [players]);

  const filteredPlayers = useMemo(() => {
    return players.filter(player => {
      const matchesSearch = player.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesPosition =
        selectedPosition === "Todos" || player.position === selectedPosition;

      return matchesSearch && matchesPosition;
    });
  }, [players, search, selectedPosition]);

  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map(part => part[0])
      .join("")
      .toUpperCase();

  if (isLoading) {
    return (
      <main className="roster-page">
        <div className="roster-loading">
          <span className="roster-loading-mark">VR</span>
          <div className="roster-loading-line" />
          <p>PREPARANDO EL EQUIPO</p>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="roster-page">
        <div className="roster-empty">
          <h2>No pudimos cargar la plantilla</h2>
          <p>Intenta nuevamente más tarde.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="roster-page">
      {/* NAVBAR */}
      <NavbarNoLayout user={user} />

      <div className="roster-wrapper">
        {/* HERO */}
        <section className="roster-hero">
          <div className="roster-hero-top">
            <div className="roster-club-label">
              <span className="roster-live-dot" />
              CLUB DE FÚTBOL · REYNOSA, TAMAULIPAS
            </div>

            <span className="roster-season">TEMPORADA 2026 / 2027</span>
          </div>

          <div className="roster-hero-main">
            <div className="roster-hero-copy">
              <span className="roster-kicker">EL EQUIPO DETRÁS DEL ESCUDO</span>

              <h1>
                SOMOS
                <br />
                <span>VAQUEROS.</span>
              </h1>

              <p>
                Talento, carácter y compromiso. Conoce a quienes defienden
                nuestros colores en cada partido.
              </p>

              <a href="#jugadores" className="roster-hero-link">
                CONOCE AL EQUIPO
                <span>↘</span>
              </a>
            </div>

            <div className="roster-hero-art" aria-hidden="true">
              <div className="roster-art-circle" />
              <div className="roster-art-number">26</div>
              <div className="roster-art-word">VAQUEROS</div>
              <div className="roster-art-cross">✳</div>
            </div>
          </div>

          <div className="roster-hero-bottom">
            <div>
              <strong>{players.length.toString().padStart(2, "0")}</strong>
              <span>JUGADORES</span>
            </div>

            <div>
              <strong>
                {new Set(players.map(player => player.position)).size
                  .toString()
                  .padStart(2, "0")}
              </strong>
              <span>POSICIONES</span>
            </div>

            <div>
              <strong>
                {technicalStaff.length.toString().padStart(2, "0")}
              </strong>
              <span>CUERPO TÉCNICO</span>
            </div>

            <span className="roster-hero-caption">
              UNA SOLA IDENTIDAD. UN SOLO EQUIPO.
            </span>
          </div>
        </section>

        {/* PLAYERS */}
        <section className="roster-players" id="jugadores">
          <div className="roster-section-top">
            <div>
              <span className="roster-overline">01 — EL PLANTEL</span>
              <h2>
                LOS QUE
                <br />
                <span>JUEGAN.</span>
              </h2>
            </div>

            <div className="roster-section-description">
              <p>Cada dorsal tiene una historia. Cada jugador, una misión.</p>
              <span>{players.length} INTEGRANTES DEL PLANTEL</span>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="roster-toolbar">
            <div className="roster-filter-list">
              {positions.map(position => (
                <button
                  key={position}
                  className={selectedPosition === position ? "selected" : ""}
                  onClick={() => setSelectedPosition(position)}
                >
                  {position}
                </button>
              ))}
            </div>

            <label className="roster-search">
              <span>⌕</span>
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="BUSCAR JUGADOR"
              />
            </label>
          </div>

          {/* GRID */}
          {filteredPlayers.length > 0 ? (
            <div className="roster-grid">
              {filteredPlayers.map((player, index) => (
                <article className="roster-player" key={player.id}>
                  <div className="roster-player-visual">
                    <div className="roster-player-topline">
                      <span>VRFC</span>
                      <span>
                        {(index + 1).toString().padStart(2, "0")} /{" "}
                        {filteredPlayers.length.toString().padStart(2, "0")}
                      </span>
                    </div>

                    <span className="roster-player-watermark">
                      {player.number ?? "—"}
                    </span>

                    {player.photo ? (
                      <img
                        src={player.photo}
                        alt={player.name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="roster-player-placeholder">
                        {getInitials(player.name)}
                      </div>
                    )}

                    <div className="roster-player-gradient" />

                    <span className="roster-player-position">
                      {player.position || "JUGADOR"}
                    </span>

                    <span className="roster-player-age">
                      {player.age ? `${player.age} AÑOS` : ""}
                    </span>
                  </div>

                  <div className="roster-player-info">
                    <div>
                      <span className="roster-player-label">EL JUGADOR</span>
                      <h3>{player.name}</h3>
                    </div>

                    <span className="roster-player-arrow">↗</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="roster-empty">
              <span>NO RESULTS</span>
              <h3>No encontramos jugadores</h3>
              <p>Intenta con otro nombre o posición.</p>
            </div>
          )}
        </section>

        {/* STAFF */}
        <section className="roster-staff">
          <div className="roster-section-top">
            <div>
              <span className="roster-overline">02 — DIRECCIÓN DEPORTIVA</span>
              <h2>
                LOS QUE
                <br />
                <span>DIRIGEN.</span>
              </h2>
            </div>

            <div className="roster-section-description">
              <p>
                Detrás de cada equipo existe una estrategia, liderazgo y trabajo
                constante.
              </p>
              <span>EL CUERPO TÉCNICO</span>
            </div>
          </div>

          <div className="roster-staff-list">
            {technicalStaff.map((member, index) => (
              <article className="roster-staff-member" key={member.id}>
                <span className="roster-staff-index">
                  {(index + 1).toString().padStart(2, "0")}
                </span>

                <div className="roster-staff-photo">
                  {member.photo ? (
                    <img src={member.photo} alt={member.name} loading="lazy" />
                  ) : (
                    <span>{getInitials(member.name)}</span>
                  )}
                </div>

                <div className="roster-staff-details">
                  <span>{member.abbr || "STAFF"}</span>
                  <h3>{member.name}</h3>
                </div>

                <p className="roster-staff-position">{member.position}</p>

                <span className="roster-staff-arrow">↗</span>
              </article>
            ))}

            {technicalStaff.length === 0 && (
              <div className="roster-empty">
                <p>Información del cuerpo técnico no disponible.</p>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="roster-footer">
          <div className="roster-footer-brand">
            <span>VR</span>
            <div>
              <strong>VAQUEROS REYNOSA</strong>
              <small>FÚTBOL CLUB</small>
            </div>
          </div>

          <p>ORGULLO DE NUESTRA TIERRA.</p>

          <span>2026 — 2027</span>
        </footer>
      </div>
    </main>
  );
};

export default SquadPage;
