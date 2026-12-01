export default function Footer() {
  return (
    <footer style={{ position: "relative", zIndex: 2, padding: "5rem 0 8rem", borderTop: "1px solid var(--line)", overflow: "hidden" }}>
      <div className="wrap" style={{ textAlign: "center" }}>
        <p className="foot-name holo">Shaham Hijab</p>
        <p style={{ font: "400 .75rem var(--mono)", color: "var(--mute)", marginTop: "1.5rem" }}>Built with Next.js and a few too many stars · © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
