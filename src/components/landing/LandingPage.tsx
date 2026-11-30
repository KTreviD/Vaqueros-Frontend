"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { RootState } from "src/slices";
import { useSelector } from "react-redux";

// @ts-expect-error Stylesheets are loaded by the Next.js bundler.
import "./landing.scss";
import "swiper/css";
import "swiper/css/pagination";
import { useGetMatchesLandingQuery } from "src/slices/api/apiSlice";
import NavbarNoLayout from "../NavBarNoLayout/NavBarNoLayout";

const sponsorships = [
  {
    name: "Bronce",
    amount: "$1,000",
    description: "Forma parte del crecimiento de nuestro club.",
    icon: "ri-medal-line",
  },
  {
    name: "Patrocinador",
    amount: "Apoya al club",
    description: "Impulsa el desarrollo deportivo de nuestros jugadores.",
    icon: "ri-shield-star-line",
  },
  {
    name: "Beca a un Vaquero",
    amount: "$30,000",
    description:
      "Contribuye directamente al desarrollo y oportunidades de un jugador.",
    icon: "ri-trophy-line",
    featured: true,
  },
];

const LandingPage = () => {
  const user = useSelector((state: RootState) => state.AuthUser.user);
  const [isNavbarShrunk, setIsNavbarShrunk] = useState(false);
  const { data, isLoading, error } = useGetMatchesLandingQuery();

  const [countdown, setCountdown] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  const next = data?.next;
  const last = data?.last;
  console.log({ next, last });
  useEffect(() => {
    const handleScroll = () => {
      setIsNavbarShrunk(window.scrollY >= 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!next?.date) return;

    const updateCountdown = () => {
      // Se asume que next.date contiene una fecha reconocible por Date.
      const [day, month, year] = next.date.split("/").map(Number);

      const target = new Date(year, month - 1, day).getTime();
      const difference = target - Date.now();

      if (difference <= 0) {
        setCountdown({
          days: "00",
          hours: "00",
          minutes: "00",
          seconds: "00",
        });
        return;
      }

      setCountdown({
        days: String(Math.floor(difference / 86400000)).padStart(2, "0"),
        hours: String(Math.floor((difference / 3600000) % 24)).padStart(2, "0"),
        minutes: String(Math.floor((difference / 60000) % 60)).padStart(2, "0"),
        seconds: String(Math.floor((difference / 1000) % 60)).padStart(2, "0"),
      });
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [next?.date]);

  return (
    <main className="vaqueros-landing">
      {/* NAVBAR */}
      <NavbarNoLayout user={user} />

      {/* HERO */}
      <section className="vr-hero" id="inicio">
        <div className="vr-hero-overlay" />

        <div className="container position-relative">
          <div className="row align-items-center min-vh-100 py-5">
            <div className="col-lg-7">
              <div className="vr-hero-content">
                <div className="vr-eyebrow">
                  <span />
                  ORGULLO DE REYNOSA
                </div>

                <h1>
                  UNA CIUDAD.
                  <br />
                  UNA PASIÓN.
                  <br />
                  <span>UN EQUIPO.</span>
                </h1>

                <p className="vr-hero-description">
                  Somos Vaqueros Reynosa FC. Representamos nuestra ciudad dentro
                  y fuera de la cancha. Esto apenas comienza.
                </p>

                <div className="d-flex flex-wrap gap-3 mt-4">
                  <Link href="/boletos" className="btn vr-btn-gold btn-lg">
                    <i className="ri-ticket-2-line me-2" />
                    Vive el partido
                  </Link>

                  <Link href="/plantilla" className="btn vr-btn-outline btn-lg">
                    Conoce al club
                    <i className="ri-arrow-right-line ms-2" />
                  </Link>
                </div>

                <div className="vr-hero-social mt-5">
                  <span>SÍGUENOS</span>
                  <a
                    href="https://www.facebook.com/profile.php?id=61592033866251"
                    aria-label="Facebook"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="ri-facebook-fill" />
                  </a>
                  <a
                    href="https://www.instagram.com/vaquerosreynosafc_oficial/"
                    aria-label="Instagram"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="ri-instagram-line" />
                  </a>
                  <a
                    href="https://www.tiktok.com/@vaquerosdereynosa"
                    aria-label="TikTok"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="ri-tiktok-fill" />
                  </a>
                </div>
              </div>
            </div>

            <div className="col-lg-5 d-none d-lg-flex justify-content-center">
              <div className="vr-hero-emblem">
                <Image
                  src="/images/vaqueros-logo.png"
                  alt="Escudo Vaqueros Reynosa FC"
                  width={370}
                  height={370}
                  priority
                />
              </div>
            </div>
          </div>
        </div>

        <div className="vr-hero-bottom">
          <span>VAQUEROS REYNOSA FC</span>
          <span>EL ORGULLO DE NUESTRA TIERRA</span>
        </div>
      </section>

      {/* INTRO */}
      <section className="vr-intro section" id="club">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-6">
              <div className="vr-section-label">
                <span>01</span> NUESTRA IDENTIDAD
              </div>

              <h2 className="vr-section-title">
                MÁS QUE UN EQUIPO.
                <br />
                <span>UNA COMUNIDAD.</span>
              </h2>

              <p className="vr-muted mt-4">
                Vaqueros Reynosa FC nace con una visión: construir un proyecto
                deportivo que represente a nuestra ciudad, impulse el talento y
                conecte a toda una comunidad a través del fútbol.
              </p>

              <p className="vr-muted">
                Queremos que cada partido sea una oportunidad para demostrar
                nuestra identidad, pasión y compromiso.
              </p>

              <Link href="/club" className="vr-text-link">
                CONOCE NUESTRA HISTORIA
                <i className="ri-arrow-right-line ms-2" />
              </Link>
            </div>

            <div className="col-lg-6">
              <div className="vr-image-frame">
                <Image
                  src="/images/vaqueros-logo.png"
                  alt="Vaqueros Reynosa FC"
                  width={750}
                  height={550}
                  className="img-fluid"
                />
                <div className="vr-image-caption">
                  <strong>VAQUEROS REYNOSA</strong>
                  <span>HECHOS PARA COMPETIR</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PARTIDOS */}
      <section className="vr-matches section" id="partidos">
        <div className="container">
          <div className="row align-items-end mb-5">
            <div className="col-md-8">
              <div className="vr-section-label">
                <span>02</span> DENTRO DE LA CANCHA
              </div>

              <h2 className="vr-section-title text-white">
                EL SIGUIENTE <span>DESAFÍO.</span>
              </h2>

              <p className="vr-muted">
                Cada jornada es una nueva oportunidad para defender nuestros
                colores.
              </p>
            </div>

            <div className="col-md-4 text-md-end">
              <Link href="/partidos" className="vr-text-link">
                VER TODOS LOS PARTIDOS
                <i className="ri-arrow-right-line ms-2" />
              </Link>
            </div>
          </div>

          <div className="vr-matches-stack">
            {/* PRÓXIMO PARTIDO */}
            {next && (
              <div className="vr-next-match">
                <div className="vr-next-match-top">
                  <div className="vr-match-status">
                    <span />
                    PRÓXIMO ENCUENTRO · {next.jornada}
                  </div>

                  <div className="vr-next-match-badge">
                    <i className="ri-calendar-event-line" />
                    PARTIDO POR VENIR
                  </div>
                </div>

                <div className="vr-next-match-main">
                  <div className="vr-next-team">
                    <Image
                      src={next.home.logo ?? "/images/team-placeholder.png"}
                      alt={next.home.name}
                      width={125}
                      height={125}
                    />
                    <strong>{next.home.name}</strong>
                    <small>LOCAL</small>
                  </div>

                  <div className="vr-next-match-center">
                    <span className="vr-next-vs">VS</span>

                    <div className="vr-next-date">
                      <strong>{next.date}</strong>
                      <span>{next.dateLabel}</span>
                    </div>

                    <div className="vr-next-venue">
                      <i className="ri-map-pin-line" />
                      {next.venue}
                    </div>
                  </div>

                  <div className="vr-next-team">
                    <Image
                      src={next.away.logo ?? "/images/team-placeholder.png"}
                      alt={next.away.name}
                      width={125}
                      height={125}
                    />
                    <strong>{next.away.name}</strong>
                    <small>VISITANTE</small>
                  </div>
                </div>

                <div className="vr-countdown">
                  <div className="vr-countdown-heading">
                    <i className="ri-timer-line" />
                    <span>LA CUENTA REGRESIVA HA COMENZADO</span>
                  </div>

                  <div className="vr-countdown-items">
                    {[
                      { value: countdown.days, label: "DÍAS" },
                      { value: countdown.hours, label: "HORAS" },
                      { value: countdown.minutes, label: "MINUTOS" },
                      { value: countdown.seconds, label: "SEGUNDOS" },
                    ].map(item => (
                      <div className="vr-countdown-item" key={item.label}>
                        <strong>{item.value}</strong>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ÚLTIMO PARTIDO */}
            {last && (
              <div
                href={`/partidos/${last.id}?localTeamId=${last.home.id}&awayTeamId=${last.away.id}`}
                className="vr-last-match"
              >
                <div className="vr-last-match-label">
                  <span />
                  ÚLTIMO RESULTADO · {last.jornada}
                </div>

                <div className="vr-last-match-content">
                  <div className="vr-last-team">
                    <Image
                      src={last.home.logo ?? "/images/team-placeholder.png"}
                      alt={last.home.name}
                      width={58}
                      height={58}
                    />
                    <strong>{last.home.name}</strong>
                  </div>

                  <div className="vr-last-score">
                    <strong>
                      {last.home.score} - {last.away.score}
                    </strong>
                    <span className={`result-${last.result}`}>
                      {last.resultLabel.toUpperCase()}
                    </span>
                  </div>

                  <div className="vr-last-team">
                    <Image
                      src={last.away.logo ?? "/images/team-placeholder.png"}
                      alt={last.away.name}
                      width={58}
                      height={58}
                    />
                    <strong>{last.away.name}</strong>
                  </div>
                </div>

                {/* <div className="vr-last-match-action">
                  VER CRÓNICA DEL PARTIDO
                  <i className="ri-arrow-right-line" />
                </div> */}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Plantilla */}
      <section className="vr-fans section" id="plantila">
        <div className="container">
          <div className="text-center mb-5">
            <div className="vr-section-label justify-content-center">
              <span>03</span> SOMOS VAQUEROS
            </div>

            <h2 className="vr-section-title">
              EL EQUIPO ES DE <span>TODOS.</span>
            </h2>

            <p className="vr-muted mx-auto vr-max-description">
              Queremos que formes parte de esta historia. Vive los partidos,
              apoya al equipo y mantente conectado con Vaqueros Reynosa.
            </p>
          </div>

          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
            }}
            pagination={{ clickable: true }}
            loop
            spaceBetween={24}
            breakpoints={{
              0: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              992: { slidesPerView: 3 },
            }}
          >
            <SwiperSlide>
              <div className="vr-fan-card">
                <div className="vr-fan-icon">
                  <i className="ri-ticket-2-line" />
                </div>
                <h4>Vive los partidos</h4>
                <p>
                  Compra tus boletos y acompaña a Vaqueros desde las gradas.
                </p>
                <Link href="/boletos">
                  COMPRAR BOLETOS
                  <i className="ri-arrow-right-line ms-2" />
                </Link>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="vr-fan-card">
                <div className="vr-fan-icon">
                  <i className="ri-user-add-line" />
                </div>
                <h4>Forma parte del club</h4>
                <p>
                  Regístrate y mantente conectado con todas las actividades de
                  Vaqueros Reynosa.
                </p>
                <Link href="/auth/register">
                  REGISTRARME
                  <i className="ri-arrow-right-line ms-2" />
                </Link>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="vr-fan-card">
                <div className="vr-fan-icon">
                  <i className="ri-heart-3-line" />
                </div>
                <h4>Apoya a Vaqueros</h4>
                <p>Contribuye al crecimiento de nuestro proyecto deportivo.</p>
                <Link href="#patrocinios">
                  CONOCER APOYOS
                  <i className="ri-arrow-right-line ms-2" />
                </Link>
              </div>
            </SwiperSlide>
          </Swiper>
        </div>
      </section>

      {/* PATROCINIOS */}
      <section className="vr-sponsors section" id="patrocinios">
        <div className="container">
          <div className="row justify-content-center text-center mb-5">
            <div className="col-lg-8">
              <div className="vr-section-label justify-content-center">
                <span>04</span> CRECEMOS JUNTOS
              </div>

              <h2 className="vr-section-title text-white">
                SÉ PARTE DE <span>ESTA HISTORIA.</span>
              </h2>

              <p className="vr-muted">
                El crecimiento de Vaqueros Reynosa es posible gracias a personas
                y empresas que creen en el deporte y en el talento de nuestra
                ciudad.
              </p>
            </div>
          </div>

          <div className="row g-4 justify-content-center">
            {sponsorships.map(item => (
              <div className="col-lg-4 col-md-6" key={item.name}>
                <div
                  className={`vr-sponsor-card ${
                    item.featured ? "featured" : ""
                  }`}
                >
                  <div className="vr-sponsor-icon">
                    <i className={item.icon} />
                  </div>

                  <h4>{item.name}</h4>
                  <h2>{item.amount}</h2>
                  <p>{item.description}</p>

                  <Link href="/patrocinios" className="btn vr-btn-gold w-100">
                    QUIERO APOYAR
                    <i className="ri-arrow-right-line ms-2" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-5">
            <p className="vr-muted">
              ¿Representas una empresa y quieres colaborar con nosotros?
            </p>
            <Link href="#contacto" className="vr-text-link">
              CONOCE LAS OPCIONES DE PATROCINIO
              <i className="ri-arrow-right-line ms-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="vr-cta">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-8">
              <span>EL FUTURO SE CONSTRUYE JUNTOS</span>
              <h2>
                REYNOSA TIENE
                <br />
                <strong>UN EQUIPO.</strong>
              </h2>
              <p>
                Sé parte de Vaqueros. Nuestra historia también puede ser la
                tuya.
              </p>
            </div>

            <div className="col-lg-4 text-lg-end">
              <Link href="/auth/register" className="btn vr-btn-dark btn-lg">
                ÚNETE A VAQUEROS
                <i className="ri-arrow-right-line ms-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section className="vr-contact section" id="contacto">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-6">
              <div className="vr-section-label">
                <span>05</span> ESTAMOS EN CONTACTO
              </div>

              <h2 className="vr-section-title">
                HABLEMOS DE <span>FÚTBOL.</span>
              </h2>

              <p className="vr-muted">
                ¿Quieres ser patrocinador, colaborar con el club o conocer más
                sobre nuestro proyecto? Nos encantaría escucharte.
              </p>

              <Link href="/contacto" className="btn vr-btn-gold mt-3">
                CONTACTAR AL CLUB
                <i className="ri-arrow-right-line ms-2" />
              </Link>
            </div>

            <div className="col-lg-6">
              <div className="vr-contact-card">
                <div className="vr-contact-item">
                  <i className="ri-map-pin-line" />
                  <div>
                    <strong>UBICACIÓN</strong>
                    <span>Reynosa, Tamaulipas, México</span>
                  </div>
                </div>

                <div className="vr-contact-item">
                  <i className="ri-instagram-line" />
                  <div>
                    <strong>INSTAGRAM</strong>
                    <a href="#" target="_blank" rel="noopener noreferrer">
                      Síguenos en redes sociales
                    </a>
                  </div>
                </div>

                <div className="vr-contact-item">
                  <i className="ri-facebook-circle-line" />
                  <div>
                    <strong>FACEBOOK</strong>
                    <a href="#" target="_blank" rel="noopener noreferrer">
                      Vaqueros Reynosa FC
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="vr-footer">
        <div className="container">
          <div className="row gy-4 align-items-center">
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-3">
                <Image
                  src="/images/vaqueros-logo.png"
                  alt="Vaqueros Reynosa FC"
                  width={55}
                  height={55}
                />
                <div className="vr-brand">
                  <strong>VAQUEROS</strong>
                  <span>REYNOSA FC</span>
                </div>
              </div>
              <p className="vr-muted mt-3">
                Una ciudad. Una pasión. Un equipo.
              </p>
            </div>

            <div className="col-lg-4">
              <div className="vr-footer-links"></div>
            </div>

            <div className="col-lg-4 text-lg-end">
              <div
                className="vr-footer-social"
                style={{ display: "inline-flex", gap: "14px" }}
              >
                <a
                  href="https://www.facebook.com/profile.php?id=61592033866251"
                  aria-label="Facebook"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ width: "50px", height: "50px", fontSize: "24px" }}
                >
                  <i className="ri-facebook-fill" />
                </a>
                <a
                  href="https://www.instagram.com/vaquerosreynosafc_oficial/"
                  aria-label="Instagram"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ width: "50px", height: "50px", fontSize: "24px" }}
                >
                  <i className="ri-instagram-line" />
                </a>
                <a
                  href="https://www.tiktok.com/@@vaquerosdereynosa"
                  aria-label="TikTok"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ width: "50px", height: "50px", fontSize: "24px" }}
                >
                  <i className="ri-tiktok-fill" />
                </a>
              </div>
            </div>
          </div>

          <div className="vr-footer-bottom">
            <span>
              © {new Date().getFullYear()} Vaqueros Reynosa FC. Todos los
              derechos reservados.
            </span>
            <span>HECHOS EN REYNOSA.</span>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default LandingPage;
