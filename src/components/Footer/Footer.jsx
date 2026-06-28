import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.icon}>⬡</span>
          <span className={styles.name}>ArbiLab</span>
        </div>
        <div className={styles.meta}>
          <span>Built by <strong>Man Patel</strong></span>
          <span className={styles.dot}>·</span>
          <a href="https://github.com/manpatel101" target="_blank" rel="noreferrer" className={styles.ghLink}>
            GitHub:- manpatel101
          </a>
          <span className={styles.dot}>·</span>
  
        </div>
      </div>
    </footer>
  );
}
