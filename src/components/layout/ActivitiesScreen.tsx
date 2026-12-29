import { useMemo } from "react";
import { Bell } from "lucide-react";
import { Link } from "wouter";
import { useUserActivity } from "../../hooks/useUserActivity";
import { useSpecialNotifications } from "../../hooks/useSpecialNotifications";
import SpecialNotificationsList from "./SpecialNotificationsList";
import { ListSkeleton } from "../ui/LoadingSkeleton";
import { formatTimestamp } from "../../utils/datetime";
import { activityDestination } from "../../navigation";

interface ActivitiesScreenProps {
  currentUserId: string;
  viewedUserId: string;
  isOwnDashboard: boolean;
  friendIds?: string[];
}

export default function ActivitiesScreen({
  currentUserId,
  viewedUserId,
  isOwnDashboard,
  friendIds = [],
}: ActivitiesScreenProps) {
  const activityUserIds = useMemo(
    () =>
      isOwnDashboard ? [currentUserId, "global", ...friendIds] : [viewedUserId],
    [currentUserId, friendIds, isOwnDashboard, viewedUserId],
  );
  const activityQuery = useUserActivity(activityUserIds);
  const special = useSpecialNotifications();
  const activities = useMemo(() => {
    const seenBroadcasts = new Set<string>();

    return (activityQuery.data ?? []).filter((activity) => {
      if (!activity.message.startsWith("Novo membro!")) return true;

      const key = activity.message.trim().toLowerCase();
      if (seenBroadcasts.has(key)) return false;
      seenBroadcasts.add(key);
      return true;
    });
  }, [activityQuery.data]);

  return (
    <section className="mx-auto w-full max-w-xl">
      <header className="border-b border-brand-ink/10 pb-5">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold-alt">
          <Bell size={14} /> Atualizações
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-brand-text">
          Atividades
        </h1>
        <p className="mt-2 text-sm text-brand-text-muted">
          Acompanhe as novidades da comunidade e de seus amigos.
        </p>
      </header>

      <SpecialNotificationsList
        notifications={special.notifications}
        unreadCount={special.unreadCount}
        onMarkRead={special.markRead}
        onMarkAllRead={() => special.markAllRead()}
        variant="page"
      />

      {activityQuery.isLoading ? (
        <div className="mt-3">
          <ListSkeleton count={6} />
        </div>
      ) : activities.length === 0 ? (
        <p className="py-14 text-center text-sm text-brand-text-muted">
          Nenhuma atividade recente por enquanto.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-brand-ink/5">
          {activities.map((activity) => {
            const destination = activityDestination(activity);
            const rowClass = "block w-full px-1 py-4 text-left transition";
            const row = (
              <>
                <p className="text-sm leading-relaxed text-brand-text">
                  {activity.message}
                </p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.12em] text-brand-text-muted">
                  {formatTimestamp(activity.created_at)}
                </p>
              </>
            );

            return (
              <li key={activity.id}>
                {destination ? (
                  <Link
                    href={destination}
                    className={`${rowClass} hover:rounded-xl hover:bg-brand-ink/5`}
                  >
                    {row}
                  </Link>
                ) : (
                  <div className={rowClass}>{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
