import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          <span className={styles.logoIcon}>⬡</span>

          <span className={styles.logoText}>
            Arbi<span className={styles.logoAccent}>Lab</span>
          </span>
        </Link>

        <button
          className={styles.menuBtn}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div
          className={`${styles.links} ${
            menuOpen ? styles.showMenu : ''
          }`}
        >
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.active}`
                : styles.link
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/concepts"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.active}`
                : styles.link
            }
          >
            Concepts
          </NavLink>

          <NavLink
            to="/live-prices"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.active}`
                : styles.link
            }
          >
            Live Prices
          </NavLink>

          <NavLink
            to="/simulator"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.active}`
                : styles.link
            }
          >
            Block Simulator
          </NavLink>
        </div>
      </div>
    </nav>
  );
}