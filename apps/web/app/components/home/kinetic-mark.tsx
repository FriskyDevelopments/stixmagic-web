export function KineticMark() {
  return (
    <div className="mark-stage" aria-hidden="true">
      <div className="mark-glow" />
      <svg className="mark-ring" viewBox="0 0 100 100">
        <circle className="ring" cx="50" cy="50" r="46.5" />
        <circle className="ring-dash" cx="50" cy="50" r="46.5" />
        <path className="spark s1" d="M84 16l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2z" />
        <path className="spark s2" d="M16 34l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" />
        <path className="spark s3" d="M78 84l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mark-img" src="/brand/icon-1024.png" alt="" />
      <div className="mark-shimmer" />
    </div>
  );
}
