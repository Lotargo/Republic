import { FloorMapApp } from '@/components/FloorMapApp';

export default function HomePage() {
  const pilotsHref = process.env.BASE_PATH?.endsWith('/pilots/floor-map') ? '../../demo.html' : undefined;
  return <FloorMapApp pilotsHref={pilotsHref} />;
}
