import { ArrowUpRight } from "lucide-react";
import { icons, Tool } from "./registry";
export function Cards({ items }: { items: Tool[] }) {
  return (
    <div className="cards">
      {items.map((t) => {
        const Icon = icons[t.icon];
        return (
          <a key={t.id} href={t.url} className={"card " + t.color}>
            <div className="tile">
              <Icon size={25} />
            </div>
            <ArrowUpRight size={19} />
            <h3>{t.name}</h3>
            <p>{t.desc}</p>
          </a>
        );
      })}
    </div>
  );
}
