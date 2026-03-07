import { cn } from "@/lib/utils";

interface Props {
    max: number;
    value: number;
    min: number;
    gaugePrimaryColor: string;
    gaugeSecondaryColor: string;
    className?: string;
}

export function AnimatedCircularProgressBar({
    max = 100,
    min = 0,
    value = 0,
    gaugePrimaryColor,
    gaugeSecondaryColor,
    className,
}: Props) {
    const circumference = 2 * Math.PI * 45;
    const percentPx = circumference / 100;

    // Constrain value between min and max
    const clampedValue = Math.min(Math.max(value, min), max);

    // Calculate percentage (0-100)
    const percent = ((clampedValue - min) / (max - min)) * 100;

    const currentPercent = percent * percentPx;

    return (
        <div
            className={cn(
                "relative size-32 flex items-center justify-center font-semibold text-2xl",
                className,
            )}
            style={
                {
                    "--circle-size": "100px",
                    "--circumference": circumference,
                    "--percent-to-px": `${currentPercent}px`,
                    "--gap-percent": "5",
                    "--offset-factor": "0",
                    "--transition-length": "1s",
                    "--transition-step": "200ms",
                    "--delay": "0s",
                    "--percent-to-deg": `${(percent * 360) / 100}deg`,
                    transform: "translateZ(0)",
                } as React.CSSProperties
            }
        >
            <svg
                fill="none"
                className="size-full"
                strokeWidth="2"
                viewBox="0 0 100 100"
            >
                {value === 0 && (
                    <circle
                        cx="50"
                        cy="50"
                        r="45"
                        strokeWidth="10"
                        strokeDashoffset="0"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="opacity-100 transition-all delay-0 duration-1000 ease-in-out"
                        style={{
                            stroke: gaugeSecondaryColor,
                            strokeDasharray: `${circumference} ${circumference}`,
                        }}
                        transform="rotate(-90 50 50)"
                    />
                )}
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    strokeWidth="10"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-100 transition-all delay-0 duration-1000 ease-in-out"
                    style={{
                        stroke: gaugeSecondaryColor,
                        strokeDasharray: `${circumference} ${circumference}`,
                    }}
                    transform="rotate(-90 50 50)"
                />
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    strokeWidth="10"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-100 transition-all delay-0 duration-1000 ease-in-out"
                    style={{
                        stroke: gaugePrimaryColor,
                        strokeDasharray: `${currentPercent} ${circumference}`,
                    }}
                    transform="rotate(-90 50 50)"
                />
            </svg>
            <span
                data-current-value={clampedValue}
                className="duration-[var(--transition-length)] delay-[var(--delay)] absolute inset-0 m-auto size-fit ease-linear animate-in fade-in"
            >
                {Math.round(clampedValue)}
            </span>
        </div>
    );
}
