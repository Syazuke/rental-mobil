import { ParallaxLayer } from "@/components/shared/Parallax";

export default function ParallaxDecor({ tone = "light", className = "" }) {
  const dark = tone === "dark";
  return (
    <div
      aria-hidden="true"
      className={[
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ParallaxLayer speed={0.15} distance={90} className="absolute -right-16 -top-24">
        <div
          className={[
            "relative h-64 w-64 rounded-full sm:h-80 sm:w-80",
            dark
              ? "bg-[radial-gradient(circle,rgba(212,175,55,0.34)_0%,rgba(212,175,55,0.1)_46%,transparent_72%)]"
              : "bg-[radial-gradient(circle,rgba(212,175,55,0.25)_0%,rgba(212,175,55,0.07)_46%,transparent_72%)]",
          ].join(" ")}
        >
          <span
            className={[
              "absolute inset-10 rounded-full border",
              dark ? "border-brand/30" : "border-brand/20",
            ].join(" ")}
          />
        </div>
      </ParallaxLayer>
      <ParallaxLayer speed={0.4} distance={70} className="absolute -left-24 bottom-0">
        <div
          className={[
            "h-52 w-52 rounded-full blur-3xl",
            dark ? "bg-accent/15" : "bg-accent/10",
          ].join(" ")}
        />
      </ParallaxLayer>
      <ParallaxLayer speed={0.4} distance={70} className="absolute inset-x-0 bottom-0">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="currentColor"
          className="h-20 w-full text-brand/10 sm:h-28"
        >
          <path d="M0,150 C180,92 320,128 500,96 C680,64 820,142 1000,110 C1180,78 1300,128 1440,94 L1440,220 L0,220 Z" />
        </svg>
      </ParallaxLayer>
      <ParallaxLayer speed={0.7} distance={60} className="absolute inset-x-0 -bottom-1">
        <svg
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          fill="currentColor"
          className="h-16 w-full text-accent/10 sm:h-24"
        >
          <path d="M0,140 C160,100 300,148 480,122 C660,96 800,120 980,146 C1160,172 1300,118 1440,136 L1440,180 L0,180 Z" />
        </svg>
      </ParallaxLayer>
    </div>
  );
}
