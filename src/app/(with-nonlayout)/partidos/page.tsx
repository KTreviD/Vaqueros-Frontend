"use client";

import React, { useMemo, useState } from "react";
import "./partidos.scss";
import { useGetAllMatchesQuery } from "src/slices/api/apiSlice";
import { useRouter } from "next/navigation";
import NavbarNoLayout from "src/components/NavBarNoLayout/NavBarNoLayout";
import { RootState } from "src/slices";
import { useSelector } from "react-redux";

type Match = {
  id: number;
  match_status: string;
  home_team_id: number;
  away_team_id: number;
  home_team: string;
  away_team: string;
  home_image: string;
  away_image: string;
  home_goals: number;
  away_goals: number;
  home_penalties: number;
  away_penalties: number;
  match_date: string;
  match_time: string;
  matchday_name: string;
  stadium_name: string;
};

type Filter = "all" | "finished" | "upcoming";

const VAQUEROS_ID = 14291;

const getTeamLogo = (teamId: number) =>
  `https://dksx1d.ligamx.net/sttcdcs/arcdgt/AfldDrct/logos/${teamId}/${teamId}.png?rnd=300622`;

function getResult(match: Match) {
  const isHome = match.home_team_id === VAQUEROS_ID;
  const goals = isHome ? match.home_goals : match.away_goals;
  const rival = isHome ? match.away_goals : match.home_goals;

  if (goals > rival) return "win";
  if (goals < rival) return "loss";
  return "draw";
}

function parseMatchDate(date: string, seasonStartYear = 2026): Date | null {
  const parts = date.split("/").map(Number);

  if (parts.length === 3) {
    const [year, month, day] = parts;
    return new Date(year, month - 1, day);
  }

  if (parts.length === 2) {
    const [day, month] = parts;
    const year = month >= 7 ? seasonStartYear : seasonStartYear + 1;
    return new Date(year, month - 1, day);
  }

  return null;
}

function formatDate(date: string) {
  const parsed = parseMatchDate(date);

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Fecha por confirmar";
  }

  return parsed.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Team({
  name,
  image,
  isVaqueros,
}: {
  name: string;
  image: string;
  isVaqueros: boolean;
}) {
  return (
    <div className={`team ${isVaqueros ? "vaqueros" : ""}`}>
      <div className="team-logo-container">
        <img
          src={image}
          alt={`Escudo de ${name}`}
          onError={e => {
            e.currentTarget.src = "/images/team-placeholder.png";
          }}
        />
      </div>
      <span>{name.trim()}</span>
      {isVaqueros && <small>VAQUEROS</small>}
    </div>
  );
}

function MatchCard({ match }: { match: Match }) {
  const router = useRouter();
  const finished = match.match_status === "Finalizado";
  const result = finished ? getResult(match) : null;

  const resultLabels = {
    win: "VICTORIA",
    draw: "EMPATE",
    loss: "DERROTA",
  };

  const isVaquerosHome = match.home_team_id === VAQUEROS_ID;

  const handleClick = () => {
    router.push(
      `/partidos/${match.id}?localTeamId=${match.home_team_id}&awayTeamId=${match.away_team_id}`
    );
  };

  return (
    <article
      className={`match-card ${finished ? "is-finished" : "is-upcoming"}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="match-top">
        <span className="matchday">{match.matchday_name}</span>

        <span className={`match-status ${finished ? "finished" : "upcoming"}`}>
          <i />
          {finished ? "FINALIZADO" : "PRÓXIMO ENCUENTRO"}
        </span>
      </div>

      <div className="match-date">
        <span>{formatDate(match.match_date)}</span>
        <span className="date-divider">/</span>
        <span>{match.match_time.replace("HC", "").trim()}</span>
      </div>

      <div className="scoreboard">
        <Team
          name={match.home_team}
          image={getTeamLogo(match.home_team_id)}
          isVaqueros={isVaquerosHome}
        />

        <div className="score-container">
          {finished ? (
            <div className="score">
              <strong
                className={match.home_goals > match.away_goals ? "winner" : ""}
              >
                {match.home_goals}
              </strong>
              <span>:</span>
              <strong
                className={match.away_goals > match.home_goals ? "winner" : ""}
              >
                {match.away_goals}
              </strong>
            </div>
          ) : (
            <div className="vs-container">
              <span>VS</span>
            </div>
          )}

          {finished &&
            match.home_goals === match.away_goals &&
            (match.home_penalties > 0 || match.away_penalties > 0) && (
              <small className="penalties">
                PEN {match.home_penalties} - {match.away_penalties}
              </small>
            )}
        </div>

        <Team
          name={match.away_team}
          image={getTeamLogo(match.away_team_id)}
          isVaqueros={match.away_team_id === VAQUEROS_ID}
        />
      </div>

      <div className="match-bottom">
        {finished ? (
          <span className={`result-label ${result}`}>
            <i />
            {resultLabels[result!]}
          </span>
        ) : (
          <span className="result-label neutral">
            <i />
            ENCUENTRO PROGRAMADO
          </span>
        )}

        <span className="stadium">
          <span className="stadium-icon">⌖</span>
          {match.stadium_name || "Estadio por confirmar"}
        </span>

        <span className="match-arrow">↗</span>
      </div>
    </article>
  );
}

const Partidos = () => {
  const user = useSelector((state: RootState) => state.AuthUser.user);

  const { data: matches = [] } = useGetAllMatchesQuery();
  const [filter, setFilter] = useState<Filter>("all");

  const sortedMatches = useMemo(() => {
    return [...matches].sort((a, b) => {
      const dateA = parseMatchDate(a.match_date)?.getTime() ?? 0;
      const dateB = parseMatchDate(b.match_date)?.getTime() ?? 0;
      return dateA - dateB;
    });
  }, [matches]);

  const filteredMatches = sortedMatches.filter(match => {
    if (filter === "finished") {
      return match.match_status === "Finalizado";
    }

    if (filter === "upcoming") {
      return match.match_status !== "Finalizado";
    }

    return true;
  });

  const finishedMatches = matches.filter(
    match => match.match_status === "Finalizado"
  );

  const wins = finishedMatches.filter(m => getResult(m) === "win").length;
  const draws = finishedMatches.filter(m => getResult(m) === "draw").length;
  const losses = finishedMatches.filter(m => getResult(m) === "loss").length;

  const goalsFor = finishedMatches.reduce(
    (sum, m) =>
      sum + (m.home_team_id === VAQUEROS_ID ? m.home_goals : m.away_goals),
    0
  );

  const goalsAgainst = finishedMatches.reduce(
    (sum, m) =>
      sum + (m.home_team_id === VAQUEROS_ID ? m.away_goals : m.home_goals),
    0
  );

  const goalDifference = goalsFor - goalsAgainst;

  return (
    <main className="page-content page">
      {/* NAVBAR */}
      <NavbarNoLayout user={user} />
      {/* HERO */}
      <section className="club-hero">
        <div className="hero-background">
          <div className="hero-glow" />
          <div className="hero-watermark">VR</div>
        </div>

        <div className="hero-content">
          <div className="hero-identity">
            <div className="hero-logo">
              <img src={getTeamLogo(VAQUEROS_ID)} alt="Vaqueros Reynosa" />
            </div>

            <div className="hero-information">
              <div className="hero-eyebrow">
                <span className="live-dot" />
                CLUB OFICIAL · LIGA PREMIER
              </div>

              <h1>
                VAQUEROS <span>REYNOSA</span>
              </h1>

              <p>La pasión nos une. El orgullo nos representa.</p>
            </div>
          </div>

          <div className="hero-season">
            <span>TEMPORADA</span>
            <strong>
              26<span>/</span>27
            </strong>
            <small>SERIE A</small>
          </div>
        </div>

        <div className="hero-footer">
          <span>REYNOSA, TAMAULIPAS</span>
          <span>ORGULLO · DISCIPLINA · PASIÓN</span>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="statistics-section">
        <div className="section-title">
          <div>
            <span className="section-eyebrow">RENDIMIENTO DEL EQUIPO</span>
            <h2>
              Estadísticas <span>generales</span>
            </h2>
          </div>

          <span className="season-tag">2026 — 2027</span>
        </div>

        <div className="stats-grid">
          <div className="stat-card primary-stat">
            <span className="stat-number">{finishedMatches.length}</span>
            <span className="stat-label">PARTIDOS JUGADOS</span>
            <span className="stat-decoration">01</span>
          </div>

          <div className="stat-card">
            <span className="stat-number win-color">{wins}</span>
            <span className="stat-label">VICTORIAS</span>
            <span className="stat-decoration">02</span>
          </div>

          <div className="stat-card">
            <span className="stat-number draw-color">{draws}</span>
            <span className="stat-label">EMPATES</span>
            <span className="stat-decoration">03</span>
          </div>

          <div className="stat-card">
            <span className="stat-number loss-color">{losses}</span>
            <span className="stat-label">DERROTAS</span>
            <span className="stat-decoration">04</span>
          </div>

          <div className="stat-card goals-stat">
            <div className="goal-numbers">
              <div>
                <strong>{goalsFor}</strong>
                <small>GF</small>
              </div>
              <span className="goal-separator">/</span>
              <div>
                <strong>{goalsAgainst}</strong>
                <small>GC</small>
              </div>
            </div>

            <span className="stat-label">GOLES A FAVOR / CONTRA</span>

            <div className="goal-difference">
              DG {goalDifference > 0 ? `+${goalDifference}` : goalDifference}
            </div>
          </div>
        </div>
      </section>

      {/* MATCHES */}
      <section className="calendar-section">
        <div className="calendar-heading">
          <div>
            <span className="section-eyebrow">SIGUE CADA ENCUENTRO</span>
            <h2>
              Calendario <span>& resultados</span>
            </h2>
            <p>Todos los partidos de Vaqueros Reynosa FC.</p>
          </div>

          <div className="match-count">
            <strong>
              {filteredMatches.length.toString().padStart(2, "0")}
            </strong>
            <span>ENCUENTROS</span>
          </div>
        </div>

        <div className="filter-bar">
          <div className="filters">
            {(
              [
                ["all", "Todos"],
                ["finished", "Resultados"],
                ["upcoming", "Próximos"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
                {filter === value && <span className="filter-indicator" />}
              </button>
            ))}
          </div>
        </div>

        <div className="matches">
          {filteredMatches.map(match => (
            <MatchCard key={match.id} match={match} />
          ))}

          {filteredMatches.length === 0 && (
            <div className="empty">
              <span>NO HAY ENCUENTROS</span>
              <p>No hay partidos disponibles para este filtro.</p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="club-footer">
        <img src={getTeamLogo(VAQUEROS_ID)} alt="" />
        <div>
          <strong>VAQUEROS REYNOSA FC</strong>
          <span>EL ORGULLO DE NUESTRA TIERRA</span>
        </div>
        <span className="footer-season">2026 / 2027</span>
      </footer>
    </main>
  );
};

export default Partidos;
