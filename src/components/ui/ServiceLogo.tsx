import { useEffect, useState } from "react";
import { getPosterUrl } from "../../services/tmdb";

interface ServiceLogoProps {
  name: string;
  /** TMDB image path. */
  logoPath: string | null;
  /** Size, corner radius and text size. */
  className?: string;
}

/** A streaming service's icon, or its first letter until (or unless) that loads. */
export default function ServiceLogo({ name, logoPath, className = "size-10 rounded-[10px] text-[15px]" }: ServiceLogoProps) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let stale = false;
    getPosterUrl(logoPath, "w154")
      .then((loaded) => !stale && setUrl(loaded))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [logoPath]);

  return (
    <span aria-hidden="true" className={`relative flex flex-none items-center justify-center overflow-hidden bg-track font-bold ${className}`}>
      {name[0]}
      {url && <img src={url} alt="" className="absolute inset-0 size-full object-cover" onError={() => setUrl(undefined)} />}
      {/* Keeps dark logos visible in dark mode. */}
      <span className="absolute inset-0 hidden rounded-[inherit] border border-outline dark:block" />
    </span>
  );
}
