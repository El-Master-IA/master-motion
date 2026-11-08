import { Composition, Folder, useCurrentFrame } from "remotion";
import { composiciones } from "./compositions";
import { setAuditFrame } from "./lib/audit";
import { FORMATOS, FPS } from "./lib/formatos";

/**
 * Registro de Remotion. Cada pieza de `compositions/index.ts` se publica en los formatos que declara,
 * con el id `<Pieza>-<formato>` (por ejemplo `MasterMotion-vertical`).
 * Cada composición va envuelta en el reloj de auditoría (lib/audit.ts): en render normal no hace nada.
 */
const conReloj = new Map<React.FC, React.FC>();
const auditada = (Pieza: React.FC): React.FC => {
  let envuelta = conReloj.get(Pieza);
  if (!envuelta) {
    envuelta = () => {
      setAuditFrame(useCurrentFrame());
      return <Pieza />;
    };
    conReloj.set(Pieza, envuelta);
  }
  return envuelta;
};

export const Raiz: React.FC = () => (
  <>
    {composiciones.map((c) => (
      <Folder key={c.id} name={c.id}>
        {c.formatos.map((f) => (
          <Composition
            key={f}
            id={`${c.id}-${f}`}
            component={auditada(c.componente)}
            durationInFrames={c.duracion}
            fps={FPS}
            width={FORMATOS[f].ancho}
            height={FORMATOS[f].alto}
          />
        ))}
      </Folder>
    ))}
  </>
);
