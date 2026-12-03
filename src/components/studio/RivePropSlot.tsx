"use client";

import { useRive } from "@rive-app/react-canvas";

export function RivePropSlot({
  rivSrc,
  fallback,
}: {
  rivSrc?: string;
  fallback: React.ReactNode;
}) {
  if (!rivSrc) return <>{fallback}</>;
  return <RivePlayer rivSrc={rivSrc} />;
}

function RivePlayer({ rivSrc }: { rivSrc: string }) {
  const { RiveComponent } = useRive({ src: rivSrc, autoplay: true });
  return <RiveComponent className="h-full w-full" />;
}
