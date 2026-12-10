/** Authored icons: 20px grid, 1.75 stroke, round joins. Decorative by default. */

type IconProps = {className?: string};

function Svg({className, children}: IconProps & {children: React.ReactNode}) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </Svg>
  );
}

export function FiltersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 6h9M15 6h2M3 14h3M9 14h8" />
      <circle cx="13.5" cy="6" r="1.75" />
      <circle cx="7.5" cy="14" r="1.75" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </Svg>
  );
}

export function ArrowIcon({
  direction,
  ...props
}: IconProps & {direction: 'left' | 'right'}) {
  return (
    <Svg {...props}>
      {direction === 'right' ? (
        <path d="M8 4.5L13.5 10 8 15.5" />
      ) : (
        <path d="M12 4.5L6.5 10 12 15.5" />
      )}
    </Svg>
  );
}

export function NoPhotoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.75" y="4.75" width="14.5" height="10.5" rx="1" />
      <path d="M2.75 12.5l4-3.5 3.5 3 2.5-2 4.5 3.5" />
      <path d="M3 3l14 14" />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 5.5h14M3 10h14M3 14.5h14" />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 8l4 4 4-4" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="M12.75 12.75L17 17" />
    </Svg>
  );
}

export function BagIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6.75h12l-.9 10.25H4.9L4 6.75z" />
      <path d="M7.25 6.75V5.5a2.75 2.75 0 015.5 0v1.25" />
    </Svg>
  );
}
