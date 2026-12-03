import Link from "next/link";
import { Icon } from "../icons";
import data from "../../catalog.json";
export const departments = Array.from(
  new Set(data.flatMap((p) => p.categories)),
).sort();
export const popular = [
  "Skin Care",
  "Eye Care",
  "Hair Care",
  "Blood Pressure",
  "Diabetes",
  "Gastro Health",
];
const glyphs: Record<string, string> = {
  "Skin Care": "skin",
  "Eye Care": "eye",
  "Hair Care": "hair",
  "Blood Pressure": "pressure",
  Diabetes: "drop",
  "Gastro Health": "leaf",
  Cardiovascular: "heart",
};
export function Departments({ names = popular }: { names?: string[] }) {
  return (
    <div className="rw-depts">
      {names.map((name, i) => (
        <Link
          key={name}
          href={"/shop/?category=" + encodeURIComponent(name)}
          className={"rw-dept hue" + (i % 6)}
        >
          <span className="rw-orb">
            <Icon name={glyphs[name] || "pill"} size={34} />
          </span>
          <strong>{name}</strong>
          <small>
            {data.filter((p) => p.categories.includes(name)).length} products
          </small>
        </Link>
      ))}
    </div>
  );
}
