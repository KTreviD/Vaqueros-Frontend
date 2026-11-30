"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "./navbarNoLayout.scss";

interface NavbarProps {
  user?: any;
}

const NavbarNoLayout = ({ user }: NavbarProps) => {
  const [isNavbarShrunk, setIsNavbarShrunk] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsNavbarShrunk(window.scrollY >= 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`navbar navbar-expand-lg fixed-top vr-navbar ${
        isNavbarShrunk ? "is-sticky" : ""
      }`}
    >
      <div className="container">
        <Link href="/" className="navbar-brand d-flex align-items-center gap-2">
          <Image
            src="/images/vaqueros-logo.png"
            alt="Vaqueros Reynosa"
            width={48}
            height={48}
          />

          <div className="vr-brand">
            <strong>VAQUEROS</strong>
            <span>REYNOSA FC</span>
          </div>
        </Link>

        <button
          className="navbar-toggler text-white"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#vrNavbar"
          aria-controls="vrNavbar"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <i className="ri-menu-line fs-24" />
        </button>

        <div className="collapse navbar-collapse" id="vrNavbar">
          <ul className="navbar-nav mx-auto gap-lg-3">
            <li className="nav-item">
              <Link href="/#inicio" className="nav-link">
                Inicio
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/partidos" className="nav-link">
                Partidos
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/plantilla" className="nav-link">
                Plantilla
              </Link>
            </li>
          </ul>

          <div className="d-flex gap-2 mt-3 mt-lg-0">
            {user ? (
              <Link href="/admin/users" className="btn vr-btn-outline">
                Admin
              </Link>
            ) : (
              <Link href="/auth/login" className="btn vr-btn-outline">
                Iniciar sesión
              </Link>
            )}

            <Link href="/boletos" className="btn vr-btn-gold">
              Comprar boletos
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavbarNoLayout;
