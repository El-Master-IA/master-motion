import { Composition, Folder, useCurrentFrame } from "remotion";
import { setAuditFrame } from "./lib/audit";
import { compositions } from "./compositions";
import { FORMATS, FPS } from "./lib/formats";

// Envoltorio de auditoría: anota el cuadro absoluto antes de que rendericen los hijos.
const withAudit = (C: React.FC): React.FC => {
  const Wrapped: React.FC = () => {
    setAuditFrame(useCurrentFrame());
    return <C />;
  };
  return Wrapped;
};

const wrapped = new Map<React.FC, React.FC>();
const audited = (C: React.FC) => {
  if (!wrapped.has(C)) wrapped.set(C, withAudit(C));
  return wrapped.get(C)!;
};

export const RemotionRoot: React.FC = () => (
  <>
    {compositions.map((c) => (
      <Folder key={c.id} name={c.id}>
        {c.formats.map((f) => (
          <Composition
            key={f}
            id={`${c.id}-${f}`}
            component={audited(c.component)}
            durationInFrames={c.durationInFrames}
            fps={FPS}
            width={FORMATS[f].width}
            height={FORMATS[f].height}
          />
        ))}
      </Folder>
    ))}
  </>
);
