import { Reveal } from "@/components/ui/Reveal";

/** Consistent section heading used across landing sections. */
export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center">
      <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
        <span className="text-gradient">{title}</span>
      </h2>
      {subtitle && (
        <p className="mt-4 text-balance text-base text-white/55 sm:text-lg">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
