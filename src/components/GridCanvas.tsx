/**
 * Section-scoped architectural drawing canvas: a graph-paper field with major
 * and minor divisions that softly fades at top and bottom boundaries so grid
 * sections transition smoothly into clean adjacent surfaces. Colours come from
 * CSS variables so the grid inverts cleanly with the active section theme.
 */
export default function GridCanvas({ subtle = false }: { subtle?: boolean }) {
  return (
    <div className={`grid-canvas${subtle ? " grid-canvas--subtle" : ""}`} aria-hidden="true">
      <div className="grid-canvas__paper" />
    </div>
  );
}
