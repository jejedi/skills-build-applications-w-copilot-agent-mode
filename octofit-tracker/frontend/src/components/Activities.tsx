import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((requestError: Error) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loading={loading}
      error={error}
      isEmpty={activities.length === 0}
      emptyText="No activities found."
    >
      <div className="d-grid gap-3">
        {activities.map((activity, index) => (
          <article className="card" key={`${activity.type}-${index}`}>
            <div className="card-body d-flex justify-content-between align-items-center gap-3">
              <div>
                <span className="badge text-bg-primary text-capitalize">{activity.type}</span>
                <p className="mb-0 mt-2">{activity.minutes} minutes</p>
              </div>
              <span className="badge text-bg-success fs-6">{activity.points} points</span>
            </div>
          </article>
        ))}
      </div>
    </CapabilityCard>
  );
}
