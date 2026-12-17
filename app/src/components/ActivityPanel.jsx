import { activityTime } from "../lib/format.js";

export default function ActivityPanel({ activity }) {
  return (
    <section className="panel activity" id="activity" aria-labelledby="activityTitle">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Since the last close</p>
          <h2 id="activityTitle">Activity</h2>
        </div>
      </div>
      <ol className="activity-list" id="activityList">
        {activity.slice(0, 6).map((entry, index) => (
          <li key={`${entry.at}-${index}`}>
            <time dateTime={entry.at}>{activityTime(entry.at)}</time>
            <p>{entry.text}</p>
          </li>
        ))}
      </ol>
      <p className="tiny muted">Actions are stored in this browser only. No account, no server.</p>
    </section>
  );
}
