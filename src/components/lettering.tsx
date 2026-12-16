// Hand-lettered lowercase outlines.
const glyphs: Record<string, [number, string]> = {
  m: [24, "M1 22V7M1 13Q1 7 7 7Q12 7 12 13V22M12 13Q12 7 18 7Q23 7 23 13V22"],
  e: [17, "M15 18Q13 22 9 22Q1 22 1 14Q1 7 9 7Q16 7 16 14H1"],
  o: [17, "M9 7Q1 7 1 14Q1 22 9 22Q16 22 16 14Q16 7 9 7"],
  t: [10, "M4 2V17Q4 22 10 22M0 7H10"],
  r: [10, "M1 22V7M1 14Q1 7 10 7"],
  a: [17, "M16 22V7M16 14Q16 7 9 7Q1 7 1 14Q1 22 9 22Q16 22 16 14"],
  f: [11, "M4 22V7Q4 1 11 1M0 7H10"],
};
export function Word({ word }: { word: string }) {
  let width = 0;
  const letters = Array.from(word, (ch, i) => {
    const [advance, d] = glyphs[ch]!;
    const x = width;
    width += advance + 1;
    return <path key={i} transform={`translate(${x} 0)`} d={d} />;
  });
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} 24`}
      style={{ width: width / 24 + "em" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="square"
      shapeRendering="crispEdges"
    >
      {letters}
    </svg>
  );
}
