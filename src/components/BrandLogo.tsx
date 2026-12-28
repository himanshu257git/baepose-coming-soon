import { Aperture } from 'lucide-react';
import './brandLogo.css';

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={dark ? 'bp-logo bp-logo-dark' : 'bp-logo'}>
      <Aperture size="1.06em" strokeWidth={2.4} aria-hidden="true" />
      <span>Bae<i>Pose</i></span>
    </span>
  );
}
