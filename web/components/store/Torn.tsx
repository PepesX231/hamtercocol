// A picture torn out of a sheet of paper (rim and mask: dev/builds/tear.py), the one frame of the course pages.
export function Torn({ src, at = "50% 50%", tone }: { src: string; at?: string; tone?: string }) {
  return <figure className="h26-torn"><div><img src={src} alt="" style={{ objectPosition: at, background: tone }} /></div></figure>;
}
