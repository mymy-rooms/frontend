import { Link } from "react-router";
import Icon from "../diary/Icon";

export default function MyMenu({ items }) {
  return (
    <div className="menu-card">
      {items.map((item) => (
        <Link to={item.to} key={item.label}>
          <span>
            <Icon name={item.icon} />
          </span>
          <strong>{item.label}</strong>
          <small>{item.value}</small>
          <Icon name="chevron" />
        </Link>
      ))}
    </div>
  );
}
