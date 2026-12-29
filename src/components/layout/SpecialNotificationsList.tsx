import { useMemo } from "react";
import clsx from "clsx";
import { Link } from "wouter";
import type { SpecialNotification } from "../../types";
import { formatTimestamp } from "../../utils/datetime";

interface SpecialNotificationsListProps {
  notifications: SpecialNotification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate?: () => void;
  variant?: "popover" | "page";
}

const MAX_READ_NOTIFICATIONS = 3;

/** Todas as não lidas aparecem; das já lidas, só as mais recentes. */
function visibleNotifications(notifications: SpecialNotification[]) {
  const recentReadIds = new Set(
    notifications
      .filter((notification) => notification.readAt)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, MAX_READ_NOTIFICATIONS)
      .map((notification) => notification.id),
  );
  return notifications.filter(
    (notification) =>
      !notification.readAt || recentReadIds.has(notification.id),
  );
}

/** Actionable notifications (group invites, requests...) that lead to a page of the app. */
export default function SpecialNotificationsList({
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
  variant = "popover",
}: SpecialNotificationsListProps) {
  const visible = useMemo(
    () => visibleNotifications(notifications),
    [notifications],
  );

  if (visible.length === 0) return null;

  return (
    <section aria-label="Notificações">
      <div
        className={clsx(
          "flex items-center justify-between gap-3",
          variant === "popover"
            ? "border-b border-brand-line-soft px-4 py-3"
            : "pt-5 pb-2",
        )}
      >
        <span className="text-xs uppercase tracking-[0.18em] text-brand-gold-alt">
          Notificações
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-text-muted transition hover:text-brand-gold"
          >
            Marcar todas como lidas
          </button>
        )}
      </div>
      <ul
        className={
          variant === "popover"
            ? "border-b border-brand-line-soft"
            : "divide-y divide-brand-ink/5"
        }
      >
        {visible.map((notification) => {
          const isUnread = !notification.readAt;
          const rowClass = clsx(
            "flex w-full items-start gap-3 text-left transition hover:bg-brand-ink/5",
            variant === "popover" ? "px-4 py-3" : "rounded-xl px-1 py-4",
          );
          const row = (
            <>
              <span
                aria-hidden
                className={clsx(
                  "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                  isUnread ? "bg-brand-gold" : "bg-transparent",
                )}
              />
              <span className="min-w-0 flex-1">
                <span
                  className={clsx(
                    "block text-sm leading-relaxed",
                    isUnread ? "text-brand-text" : "text-brand-text-muted",
                  )}
                >
                  {notification.message}
                  {isUnread && <span className="sr-only"> (não lida)</span>}
                </span>
                <span className="mt-1 block text-[10px] uppercase tracking-[0.12em] text-brand-text-muted">
                  {formatTimestamp(notification.createdAt)}
                </span>
              </span>
            </>
          );
          return (
            <li key={notification.id}>
              {notification.link ? (
                <Link
                  href={notification.link}
                  onClick={() => {
                    if (isUnread) onMarkRead(notification.id);
                    onNavigate?.();
                  }}
                  className={rowClass}
                >
                  {row}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => isUnread && onMarkRead(notification.id)}
                  className={rowClass}
                >
                  {row}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
