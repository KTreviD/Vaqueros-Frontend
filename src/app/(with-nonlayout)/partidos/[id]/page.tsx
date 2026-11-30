"use client";

import { useGetMatchDataQuery } from "src/slices/api/apiSlice";
import "./partidoId.scss";
import { useParams, useSearchParams } from "next/navigation";
import NavbarNoLayout from "src/components/NavBarNoLayout/NavBarNoLayout";
import { RootState } from "src/slices";
import { useSelector } from "react-redux";

const eventLabels: Record<string, string> = {
  goal: "Gol",
  yellow_card: "Tarjeta amarilla",
  red_card: "Tarjeta roja",
  substitution: "Sustitución",
};

const eventIcons: Record<string, string> = {
  goal: "⚽",
  yellow_card: "🟨",
  red_card: "🟥",
  substitution: "🔄",
};

const PartidoPage = () => {
  const user = useSelector((state: RootState) => state.AuthUser.user);

  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const localTeamId = Number(searchParams.get("localTeamId"));
  const awayTeamId = Number(searchParams.get("awayTeamId"));

  const { data, isLoading, isError } = useGetMatchDataQuery({
    matchId: Number(id),
    localTeamId,
    awayTeamId,
  });

  if (isLoading) {
    return (
      <main className="match-detail">
        <div className="match-message">
          <div className="loading-spinner" />
          <span>CARGANDO INFORMACIÓN DEL PARTIDO</span>
        </div>
      </main>
    );
  }

  if (isError || !data) {
    return (
      <main className="match-detail">
        <div className="match-message error-message">
          <span>!</span>
          <h2>No se pudo cargar el partido</h2>
          <p>Intenta nuevamente más tarde.</p>
        </div>
      </main>
    );
  }

  const { match, home, away, timeline } = data;

  const teams = [
    {
      id: home.id,
      name: match.home_team,
      image: match.home_image,
      starters: home.starters,
      substitutes: home.substitutes,
      staff: home.staff,
    },
    {
      id: away.id,
      name: match.away_team,
      image: match.away_image,
      starters: away.starters,
      substitutes: away.substitutes,
      staff: away.staff,
    },
  ];

  const sortedTimeline = [...timeline].sort((a, b) => {
    const minuteA = a.minute + (a.extraTime ?? 0) / 100;
    const minuteB = b.minute + (b.extraTime ?? 0) / 100;
    return minuteA - minuteB;
  });

  const isFinished = match.match_status === "Finalizado";

  return (
    <main className="match-detail">
      {/* NAVBAR */}
      <NavbarNoLayout user={user} />
      {/* SCOREBOARD */}
      <section className="match-header">
        <div className="scoreboard-background">
          <span>VS</span>
        </div>

        <div className="match-header-info">
          <div className="competition-info">
            <span className="competition-indicator" />
            <span>{match.league}</span>
            <span className="header-separator">/</span>
            <span>{match.matchday_name}</span>
          </div>

          <span
            className={`match-status ${isFinished ? "finished" : "upcoming"}`}
          >
            <i />
            {match.sheet_status_description || match.match_status}
          </span>
        </div>

        <div className="match-score">
          <div className="match-team home-team">
            <div className="team-crest">
              <img src={match.home_image} alt={match.home_team} />
            </div>
            <h2>{match.home_team}</h2>
            <span className="team-side">LOCAL</span>
          </div>

          <div className="score-container">
            <div className="score">
              <strong>{match.home_goals}</strong>
              <span>:</span>
              <strong>{match.away_goals}</strong>
            </div>

            {(match.home_penalties > 0 || match.away_penalties > 0) && (
              <div className="penalties">
                <span>PENALES</span>
                <strong>
                  {match.home_penalties} - {match.away_penalties}
                </strong>
              </div>
            )}

            <span className="score-status">
              {isFinished ? "RESULTADO FINAL" : "MARCADOR"}
            </span>
          </div>

          <div className="match-team away-team">
            <div className="team-crest">
              <img src={match.away_image} alt={match.away_team} />
            </div>
            <h2>{match.away_team}</h2>
            <span className="team-side">VISITANTE</span>
          </div>
        </div>

        <div className="match-information">
          <div className="information-item">
            <span className="information-icon">◷</span>
            <div>
              <small>FECHA</small>
              <strong>{match.match_long_date}</strong>
            </div>
          </div>

          <div className="information-item">
            <span className="information-icon">◷</span>
            <div>
              <small>HORARIO</small>
              <strong>{match.match_time_local}</strong>
            </div>
          </div>

          <div className="information-item">
            <span className="information-icon">⌖</span>
            <div>
              <small>ESTADIO</small>
              <strong>{match.stadium_name}</strong>
            </div>
          </div>

          <div className="information-item">
            <span className="information-icon">♜</span>
            <div>
              <small>COMPETICIÓN</small>
              <strong>{match.league}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="match-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">RESUMEN DEL ENCUENTRO</span>
            <h2>
              Eventos <span>del partido</span>
            </h2>
          </div>
          <span className="section-counter">
            {sortedTimeline.length.toString().padStart(2, "0")} EVENTOS
          </span>
        </div>

        {sortedTimeline.length === 0 ? (
          <div className="empty-message">
            <span>◷</span>
            <p>No hay eventos registrados para este encuentro.</p>
          </div>
        ) : (
          <div className="timeline">
            {sortedTimeline.map(event => {
              const isHome = event.team === "local";

              return (
                <div
                  key={event.id}
                  className={`timeline-event ${
                    isHome ? "home-event" : "away-event"
                  }`}
                >
                  <div className="event-side">
                    {isHome && (
                      <div className="event-content">
                        <strong>{eventLabels[event.type] || event.type}</strong>

                        {event.type === "substitution" ? (
                          <div className="substitution-players">
                            <p className="player-in">
                              <span>↑</span>
                              {event.playerIn || "Sin información"}
                            </p>
                            <p className="player-out">
                              <span>↓</span>
                              {event.playerOut || "Sin información"}
                            </p>
                          </div>
                        ) : (
                          <p>
                            {event.playerName ||
                              event.description ||
                              "Sin información"}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className={`event-minute ${event.type}`}>
                    <span>{eventIcons[event.type] || "•"}</span>
                    <strong>
                      {event.minute}
                      {event.extraTime ? `+${event.extraTime}` : ""}'
                    </strong>
                  </div>

                  <div className="event-side">
                    {!isHome && (
                      <div className="event-content">
                        <strong>{eventLabels[event.type] || event.type}</strong>

                        {event.type === "substitution" ? (
                          <div className="substitution-players">
                            <p className="player-in">
                              <span>↑</span>
                              {event.playerIn || "Sin información"}
                            </p>
                            <p className="player-out">
                              <span>↓</span>
                              {event.playerOut || "Sin información"}
                            </p>
                          </div>
                        ) : (
                          <p>
                            {event.playerName ||
                              event.description ||
                              "Sin información"}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* LINEUPS */}
      <section className="match-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">LOS PROTAGONISTAS</span>
            <h2>
              Alineaciones <span>oficiales</span>
            </h2>
          </div>
        </div>

        <div className="teams-grid">
          {teams.map(team => (
            <div key={team.id} className="team-card">
              <div className="team-card-header">
                <div className="team-card-crest">
                  <img src={team.image} alt={team.name} />
                </div>
                <div>
                  <small>PLANTILLA</small>
                  <h3>{team.name}</h3>
                </div>
              </div>

              <h4 className="subsection-title">
                <span>TITULARES</span>
                <i />
                <span>{team.starters.length}</span>
              </h4>

              {team.starters.length === 0 ? (
                <p className="empty-message">Sin alineación registrada.</p>
              ) : (
                <div className="players-list">
                  {team.starters.map(player => (
                    <div key={player.player_id} className="player-row">
                      <span className="player-shirt">{player.shirt}</span>

                      <div className="player-info">
                        <strong>
                          {player.name}
                          {player.captain === 1 && (
                            <span className="captain">C</span>
                          )}
                        </strong>
                        <small>{player.position}</small>
                      </div>

                      <span className="player-minutes">
                        {player.minutes_played}'
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <h4 className="subsection-title substitutes-title">
                <span>SUPLENTES</span>
                <i />
                <span>{team.substitutes.length}</span>
              </h4>

              {team.substitutes.length === 0 ? (
                <p className="empty-message">Sin suplentes registrados.</p>
              ) : (
                <div className="players-list">
                  {team.substitutes.map(player => (
                    <div key={player.player_id} className="player-row">
                      <span className="player-shirt substitute-shirt">
                        {player.shirt}
                      </span>

                      <div className="player-info">
                        <strong>{player.name}</strong>
                        <small>{player.position}</small>
                      </div>

                      <span className="player-minutes">
                        {player.minutes_played}'
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* STAFF */}
      <section className="match-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DIRECCIÓN DEPORTIVA</span>
            <h2>
              Cuerpo <span>técnico</span>
            </h2>
          </div>
        </div>

        <div className="teams-grid">
          {teams.map(team => (
            <div key={team.id} className="team-card staff-card">
              <div className="team-card-header">
                <div className="team-card-crest">
                  <img src={team.image} alt={team.name} />
                </div>
                <div>
                  <small>STAFF OFICIAL</small>
                  <h3>{team.name}</h3>
                </div>
              </div>

              {team.staff.length === 0 ? (
                <p className="empty-message">
                  No hay cuerpo técnico registrado.
                </p>
              ) : (
                <div className="staff-list">
                  {team.staff.map(person => (
                    <div key={person.technical_staff_id} className="staff-row">
                      <div className="staff-avatar">
                        {person.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{person.name}</strong>
                        <span>{person.position}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* REFEREES */}
      <section className="match-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">OFICIALES DEL ENCUENTRO</span>
            <h2>
              Equipo <span>arbitral</span>
            </h2>
          </div>
        </div>

        <div className="referees-grid">
          {[
            ["Árbitro central", match.center_referee],
            ["Asistente 1", match.assistant_referee_1],
            ["Asistente 2", match.assistant_referee_2],
            ["Cuarto oficial", match.fourth_official],
          ].map(([role, name]) => (
            <div className="referee-row" key={role}>
              <span className="referee-icon">♙</span>
              <div>
                <small>{role}</small>
                <strong>{name || "No disponible"}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="match-footer">
        <span>VAQUEROS REYNOSA FC</span>
        <div />
        <span>ORGULLO DE NUESTRA TIERRA</span>
      </footer>
    </main>
  );
};

export default PartidoPage;
