import React, { useRef } from "react";
// Components
import Icon from "../site/Icon";
// Context
import { useMemory } from "../../contexts/MemoryContext";
// Data
import { Project } from "../../data/projects";
import { STEPS_FROM_COMPUTER, System, SYSTEMS } from "../../data/systems";
// Lib
import { pathOf } from "../../lib/routes";
import { getVisitor } from "../../lib/visitor";

const INFO = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.6h.01";

const LINK =
  "text-link underline decoration-2 underline-offset-[5px] text-[17px]";

// The system whose file was downloaded last, if any.
export const useDownloaded = ({ id }: Project) =>
  useMemory<System | "">(`downloaded ${id}`, "");

const share = async ({ id, name }: Project) => {
  const url = window.location.origin + pathOf(id);
  if (!navigator.share) {
    window.location.href = `mailto:?subject=${encodeURIComponent(
      name
    )}&body=${encodeURIComponent(url)}`;
    return;
  }
  try {
    await navigator.share({ title: name, url });
  } catch {
    // They changed their mind.
  }
};

// For who cannot use the app on what they are on.
const Cannot = ({ children }: { children: string }) => (
  <p className="flex max-w-[34em] gap-[12px] font-bold">
    <Icon path={INFO} className="-mt-px h-[24px] w-[24px] flex-none" />
    {children}
  </p>
);

interface Props {
  project: Project;
  // Leaves out why a system stops the app, where there is no room for it.
  brief: boolean;
}

/**
 * The way to get an app, which depends on what the visitor is on. Once it is
 * downloading, this says how to open it.
 */
const Downloads = ({ project, brief }: Props) => {
  const [downloaded, setDownloaded] = useDownloaded(project);
  const button = useRef<HTMLAnchorElement>(null);
  const { name, downloads } = project;
  if (!downloads) return null;

  const { version, files, scan } = downloads;
  const systems = Object.keys(files) as System[];
  const visitor = getVisitor();
  const forPhones = !!files.android;
  const apple = visitor === "iphone" || visitor === "ipad";
  const onPhone = apple || visitor === "android";

  if (forPhones && apple) {
    const device = visitor === "ipad" ? "iPad" : "iPhone";
    return (
      <div className="downloads">
        <Cannot>
          {`${name} is an Android app, so it can't be installed on an ${device}.`}
        </Cannot>
      </div>
    );
  }
  if (!forPhones && onPhone) {
    const names = systems.map((system) => SYSTEMS[system].name).join(", ");
    return (
      <div className="downloads">
        <Cannot>
          {`${name} runs on ${names.replace(
            /, (\w+)$/,
            " and $1"
          )}. Open this page on your computer to download it.`}
        </Cannot>
        <button
          type="button"
          className="button text-[19px]"
          onClick={() => share(project)}
        >
          Share this page
        </button>
      </div>
    );
  }

  const own = systems.find((system) => system === visitor) || systems[0];
  const shown = downloaded || own;
  const scanned = forPhones && !onPhone;
  const steps = scanned ? STEPS_FROM_COMPUTER : SYSTEMS[shown].steps;

  const { href, size, needs } = files[shown]!;
  const details = (
    <p>
      Version {version}
      {size && `, ${size}`}. Needs {needs}.
    </p>
  );

  return (
    <div className="downloads">
      {scanned ? (
        <div className="flex items-center gap-[20px]">
          <img
            src={scan}
            alt="A code to scan with your phone. It opens this page."
            className="h-[132px] w-[132px] flex-none rounded-[16px] border-4 border-ink bg-white p-[7px]"
          />
          <div className="flex flex-col items-start gap-[2px]">
            <p className="text-[19px] font-extrabold">
              Scan to get it on your Android phone
            </p>
            {details}
            <a
              href={href}
              className={LINK}
              onClick={() => setDownloaded(() => shown)}
            >
              Download the file here instead
            </a>
          </div>
        </div>
      ) : (
        <a
          ref={button}
          href={href}
          className="button text-[19px]"
          onClick={() => setDownloaded(() => shown)}
        >
          Download for {SYSTEMS[shown].name}
        </a>
      )}

      {!scanned && !downloaded && details}
      {!scanned && !downloaded && systems.length > 1 && (
        <div className="flex flex-wrap items-center gap-x-[16px]">
          <span>Also for</span>
          {systems
            .filter((system) => system !== shown)
            .map((system) => (
              <a
                key={system}
                href={files[system]!.href}
                className={LINK}
                onClick={() => {
                  // These links go away, and the button is now for this system.
                  button.current?.focus({ preventScroll: true });
                  setDownloaded(() => system);
                }}
              >
                {SYSTEMS[system].name}
              </a>
            ))}
        </div>
      )}

      {downloaded && (
        <div
          role="status"
          className="flex max-w-[34em] flex-col gap-[8px] [text-wrap:pretty]"
        >
          <p className="text-[19px] font-extrabold">
            Your download has started
          </p>
          <p>{steps.when}:</p>
          <ol className="flex list-decimal flex-col gap-[7px] pl-[1.35em] marker:font-extrabold">
            {steps.list.map((step) => (
              <li key={step} className="pl-[0.25em]">
                {step}
              </li>
            ))}
          </ol>
          {!brief && steps.why && <p>{steps.why}</p>}
        </div>
      )}
    </div>
  );
};

export default Downloads;
