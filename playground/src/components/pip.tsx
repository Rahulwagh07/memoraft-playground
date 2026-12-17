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

export function Pip({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-auto w-8 shrink-0 ${className}`}
      viewBox="0 0 24 20"
      shapeRendering="crispEdges"
    >
      {paths.map(({ name, d }) => (
        <path key={name} fill={"var(--" + name + ")"} d={d} />
      ))}
    </svg>
  );
}
