"use client";

const GOV_AGENCIES = [
  { name: "กรมพัฒนาธุรกิจการค้า", logo: "/gov-logos/dbd.png" },
  { name: "กรมสรรพากร", logo: "/gov-logos/revenue-emblem.svg" },
  { name: "กรมบัญชีกลาง", logo: "/gov-logos/comptroller.svg" },
  { name: "สำนักงานประกันสังคม", logo: "/gov-logos/sso.svg" },
  { name: "กรมศุลกากร", logo: "/gov-logos/customs.svg" },
] as const;

export function GovernmentServicesScreen(_props: { preview?: boolean } = {}) {
  return (
    <div className="gov-agency-list">
      <style>{`
        .gov-agency-list { display: flex; flex-direction: column; gap: 8px; }
        .gov-agency-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fff;
          transition: border-color 120ms ease;
        }
        .gov-agency-row:hover { border-color: #9ca3af; }
        .gov-agency-logo {
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .gov-agency-logo img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
        }
        .gov-agency-name {
          font-size: 13px;
          font-weight: 600;
          line-height: 1.3;
          color: inherit;
        }
      `}</style>
      {GOV_AGENCIES.map((a) => (
        <div key={a.name} className="gov-agency-row" aria-label={a.name}>
          <span className="gov-agency-logo">
            <img
              src={a.logo}
              alt={a.name}
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </span>
          <span className="gov-agency-name">{a.name}</span>
        </div>
      ))}
    </div>
  );
}
