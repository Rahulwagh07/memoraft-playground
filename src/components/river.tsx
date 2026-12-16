// Stepped silhouettes on a shared 400px grid. Batch the small details by ink.
function scatter(count: number, draw: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => draw(i)).join("");
}
const hills = [0, 1, 2].map(
  (layer) =>
    "M0 80" +
    scatter(100, (i) => {
      const x = i * 4;
      const y = Math.round(
        42 +
          layer * 8 -
          Math.abs(50 - i) * 0.46 +
          6 * Math.sin(i * 0.17 + layer * 2) +
          2 * Math.cos(i * 0.41),
      );
      return `V${y}H${x + 4}`;
    }) +
    "V80Z",
);
function bank(seed: number) {
  const pines = scatter(20, (i) => {
    const x = i * 6,
      h = Math.max(
        6,
        Math.round(
          (1 - i / 24) *
            (28 + 13 * Math.cos(i * 13 + seed) + 11 * Math.sin(i * 3)),
        ),
      );
    return scatter(h, (j) => {
      const width = 1 + Math.floor((j / h) * 4) + Math.floor((j % 6) / 3);
      return `M${x - width} ${65 - h + j}h${2 * width}v1h-${2 * width}Z`;
    });
  });
  return (
    <g>
      <path fill="var(--forest)" d={pines} />
      <path
        fill="var(--deep)"
        d="M0 50H12V54H31V58H62V60H87V62H128V65H146V68H0Z"
      />
      <path fill="var(--grass)" d="M0 59H30V61H67V64H120V66H148V68H0Z" />
      <path fill="var(--foam)" d="M0 68H154V69H0ZM100 71H132V72H100Z" />
      <path
        fill="var(--deep)"
        d="M0 76H20V79H40V82H52V85H64V91H87V97H102V106H0Z"
      />
      <path
        fill="var(--meadow)"
        d="M0 69H13V74H24V78H41V81H53V85H63V90H44V93H76V96H90V101H106V106H0Z"
      />
      <path
        fill="var(--grass)"
        d={scatter(
          90,
          (i) =>
            `M${(i * 13 + seed) % 65} ${Math.round(81 + ((i * 13 + seed) % 65) * 0.22 + (i % 9))}h3v1h-3Z`,
        )}
      />
      {["cream", "bloom", "shine"].map((token, j) => (
        <path
          key={token}
          fill={`var(--${token})`}
          d={scatter(
            8,
            (i) =>
              `M${(i * 17 + j * 9 + seed) % 61} ${Math.round(78 + ((i * 17 + j * 9 + seed) % 61) * 0.24 + ((i * 7 + j * 3) % 13))}h1v1h1v1h-1v1h-1v-1h-1v-1h1Z`,
          )}
        />
      ))}
    </g>
  );
}
export function River() {
  return (
    <svg
      className="river"
      aria-hidden="true"
      viewBox="0 0 400 105"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id="water" x2="0" y2="1">
          <stop stopColor="var(--foam)" />
          <stop offset=".3" stopColor="var(--stream)" />
          <stop offset="1" stopColor="var(--lake)" />
        </linearGradient>
      </defs>

      {hills.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={["var(--ridge)", "var(--hill)", "var(--mist)"][i]}
        />
      ))}
      <path fill="url(#water)" d="M0 62H400V105H0Z" />
      {["foam", "glow"].map((token, j) => (
        <path
          className="ripple"
          key={token}
          fill={`var(--${token})`}
          d={scatter(
            95,
            (i) =>
              `M${(i * 73 + j * 21) % 400} ${63 + ((i * 29 + j * 7) % 42)}h${2 + (i % 10)}v1H${(i * 73 + j * 21) % 400}Z`,
          )}
        />
      ))}
      {bank(4)}
      <g transform="translate(400 0) scale(-1 1)">{bank(7)}</g>
    </svg>
  );
}
export function Sky() {
  return (
    <div className="weather" aria-hidden="true">
      {[1, 2, 3, 4].map((i) => (
        <svg
          key={i}
          viewBox="0 0 52 14"
          className={"cloud c" + i}
          shapeRendering="crispEdges"
        >
          <path
            fill="var(--cloud-edge)"
            d="M0 14V10H3V8H9V6H14V3H17V1H29V3H32V7H39V9H46V11H52V14Z"
          />
          <path
            fill="var(--cloud)"
            d="M1 12V10H5V9H10V7H15V4H18V2H28V4H31V8H38V10H45V12Z"
          />
        </svg>
      ))}
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={{
            left: (i % 2 ? 94 - (i % 5) : 2 + (i % 7)) + "%",
            top: 9 + ((i * 23) % 71) + "%",
            animationDelay: -i * 0.31 + "s",
          }}
        />
      ))}
    </div>
  );
}
