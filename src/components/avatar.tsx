import Image from "next/image";

/** The photo, or the first letter of the name. Decorative: the name is always next to it. */
export function Avatar({ name, image, size = 44 }: { name: string; image: string | null; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.5 };
  return image ? (
    <Image src={`/media/${image}`} alt="" width={size} height={size} style={style} className="flex-none rounded-full object-cover" />
  ) : (
    <span aria-hidden style={style} className="flex flex-none items-center justify-center rounded-full bg-ink font-title leading-none text-white">
      {[...name][0]?.toUpperCase()}
    </span>
  );
}
