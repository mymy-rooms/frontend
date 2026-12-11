import { formatDate } from "./date";
import Icon from "./Icon";

function Score({ type, label, value }) {
  return (
    <span className="diary-card__score">
      {type === "star" ? (
        <Icon name="star" className="diary-card__star" />
      ) : (
        <span className="diary-card__scary" aria-hidden="true">
          !
        </span>
      )}
      <span className="sr-only">{label}</span>
      {value?.toFixed(1) ?? "-"}
    </span>
  );
}

export default function DiaryCard({ diary, onClick }) {
  const withText = diary.companions?.map((c) => c.name).join(", ");
  return (
    <button type="button" className="diary-card" onClick={() => onClick(diary)}>
      <span className="diary-card__thumb">{diary.roomName.slice(0, 1)}</span>
      <span className="diary-card__content">
        <span className="diary-card__top">
          <span className="diary-card__titles">
            <strong>
              {diary.no != null && (
                <em className="diary-card__no">#{diary.no}</em>
              )}
              {diary.roomName}
            </strong>
            <small>
              {diary.storeName || "매장 미입력"}
              {diary.playedAt && ` · ${formatDate(diary.playedAt)}`}
            </small>
          </span>
          <Icon name="chevron" className="diary-card__chevron" />
        </span>
        <span className="diary-card__bottom">
          <Score type="star" label="평점" value={diary.score} />
          <Score type="scary" label="공포도" value={diary.scary} />
          {withText && (
            <small className="diary-card__with">with {withText}</small>
          )}
        </span>
      </span>
    </button>
  );
}
