export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size }} aria-hidden="true">
      STIX <i>MΛGIC</i>
    </span>
  );
}
