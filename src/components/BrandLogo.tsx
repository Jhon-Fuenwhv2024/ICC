export function BrandLogo({
  src,
  size = 40,
  alt = "Logo institucional",
}: {
  src: string;
  size?: number;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="brand-logo" src={src} alt={alt} width={size} height={size} />
  );
}
