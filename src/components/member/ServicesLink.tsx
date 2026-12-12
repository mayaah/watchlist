import { Link, useLocation } from "react-router";
import { useOurServices } from "../../hooks/useOurServices";
import { useServiceLogos } from "../../hooks/useServiceLogos";
import { SERVICES } from "../../utils/services";
import { ChevronRightIcon } from "../list/icons";
import ServiceLogo from "../ui/ServiceLogo";

/** The account sheet's row for our streaming services, showing the ones picked. */
export default function ServicesLink() {
  const { picked } = useOurServices();
  const logos = useServiceLogos();
  const { pathname, search } = useLocation();
  const ours = SERVICES.filter(({ id }) => picked.has(id));

  return (
    <Link to="/services" state={{ from: pathname + search }} className="flex flex-col gap-2.5">
      <span className="flex min-h-11 items-center justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <span className="text-base font-bold">Our streaming services</span>
          <span className="text-[13px] text-muted">Shared by Sam and Maya · used by “On our services”</span>
        </span>
        <ChevronRightIcon />
      </span>
      {ours.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {ours.map(({ id, name }) => (
            <span key={id} className="flex h-8 items-center gap-1.5 rounded-full border border-line pr-2.5 pl-1 text-[13px] font-semibold">
              <ServiceLogo name={name} logoPath={logos[id] ?? null} className="size-6 rounded-lg text-[11px]" />
              {name}
            </span>
          ))}
        </span>
      )}
    </Link>
  );
}
