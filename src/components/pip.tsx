// Each run is one row of Pip's pixel sprite.
const sprite = [
  "    ####        ####",
  "   #oooo########oooo#",
  "   #obboooooooooodbo#",
  "   #dooyyyyyyyyyoodd#",
  "    #oyoooooooooood#",
  "   #oyoooooooooooood#",
  "   #oooooooooooooood#",
  "  #oooo##oooooo##oood#",
  "  #oooo##ooccco##oood#",
  "  #oppoccchhhccccoppd#",
  "  #oocccccchcccccccdd#",
  "   #docccchchcccccdd#",
  "    #ddccccccccccdd#",
  "    ##tttttttttttt##",
  "   #do#ggggggggg#ggo#",
  "   #doo#cccccccc#g#d#",
  "   #ddd#cccccccc###d#",
  "    #ddccccccccccdd#",
  "    #bbb########bbb#",
  "     ###        ###",
];
const palette: Record<string, string> = {
  "#": "outline",
  o: "fur",
  d: "shade",
  b: "paw",
  c: "cream",
  h: "nose",
  p: "blush",
  t: "scarf",
  g: "knot",
  y: "shine",
};
const paths = Object.entries(palette).map(([key, name]) => ({
  name,
  d: sprite
    .map((row, y) =>
      Array.from(row.matchAll(/(.)\1*/g), (m) =>
        m[1] === key
          ? "M" + m.index + " " + y + "h" + m[0].length + "v1H" + m.index + "Z"
          : "",
      ).join(""),
    )
    .join(""),
}));
export function Pip() {
  return (
    <svg
      aria-hidden="true"
      className="pip"
      viewBox="0 0 24 20"
      shapeRendering="crispEdges"
    >
      {paths.map(({ name, d }) => (
        <path key={name} fill={"var(--" + name + ")"} d={d} />
      ))}
    </svg>
  );
}
export function Raft() {
  return (
    <svg aria-hidden="true" viewBox="0 0 56 12" shapeRendering="crispEdges">
      <path
        fill="var(--outline)"
        d="M4 0H52V2H55V4H56V9H54V11H2V9H0V4H1V2H4Z"
      />
      <path fill="var(--paw)" d="M4 1H52V3H54V9H2V3H4Z" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={"translate(" + (2 + 9 * i) + " 1)"}>
          <path fill="var(--shade)" d="M2 0H7V2H8V7H6V9H1V8H0V3H1V1H2Z" />
          <path fill="var(--shine)" d="M1 2H7V4H8V7H6V8H2V7H0V4H1Z" />
          <path fill="var(--shade)" d="M2 4H6V7H2Z" />
          <path fill="var(--cream)" d="M2 2H6V3H2Z" />
        </g>
      ))}
    </svg>
  );
}
