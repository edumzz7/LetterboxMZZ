import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { usePageToggle } from "../../hooks/usePageToggle";
import clsx from "clsx";
import { useUserActivity } from "../../hooks/useUserActivity";
import { useSpecialNotifications } from "../../hooks/useSpecialNotifications";
import SpecialNotificationsList from "./SpecialNotificationsList";
import { formatTimestamp } from "../../utils/datetime";
import { activityDestination } from "../../navigation";
import { HEADER_MENU_OPEN_EVENT } from "../../utils/constants";
import { notifyHeaderMenuOpen } from "../../utils/functions";

interface UserEventBellProps {
  currentUserId: string;
  viewedUserId: string;
  isOwnDashboard: boolean;
  friendIds?: string[];
  onBadgeChange?: (count: number) => void;
}

const SEEN_KEY_PREFIX = "letterboxmzz_seen_notifications_v1_";

function readSeenTimestamp(userId: string) {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(`${SEEN_KEY_PREFIX}${userId}`) ?? "";
}

function writeSeenTimestamp(userId: string, timestamp: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${SEEN_KEY_PREFIX}${userId}`, timestamp);
}

export default function UserEventBell({
  currentUserId,
  viewedUserId,
  isOwnDashboard,
  friendIds = [],
  onBadgeChange,
}: UserEventBellProps) {
  const [open, setOpen] = useState(false);
  const [seenTimestamp, setSeenTimestamp] = useState(() =>
    readSeenTimestamp(currentUserId),
  );
  const activityUserIds = useMemo(() => {
    if (isOwnDashboard) {
      return [currentUserId, "global", ...friendIds];
    } else {
      return [viewedUserId];
    }
  }, [isOwnDashboard, currentUserId, viewedUserId, friendIds]);
  const activityQuery = useUserActivity(activityUserIds);
  const special = useSpecialNotifications();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activitiesPage = usePageToggle("/atividades");
  const onActivitiesPage = activitiesPage.active;

  useEffect(() => {
    setSeenTimestamp(readSeenTimestamp(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleOtherHeaderMenu = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== "activity") setOpen(false);
    };
    window.addEventListener(HEADER_MENU_OPEN_EVENT, handleOtherHeaderMenu);
    return () =>
      window.removeEventListener(HEADER_MENU_OPEN_EVENT, handleOtherHeaderMenu);
  }, []);

  const items = useMemo(() => {
    const rawItems = activityQuery.data ?? [];
    const seenBroadcasts = new Set<string>();

    return rawItems.filter((item) => {
      if (!item.message.startsWith("Novo membro!")) {
        return true;
      }

      const key = item.message.trim().toLowerCase();
      if (seenBroadcasts.has(key)) {
        return false;
      }

      seenBroadcasts.add(key);
      return true;
    });
  }, [activityQuery.data]);
  const isLoading = activityQuery.isLoading;

  const unseenCount = useMemo(() => {
    if (!isOwnDashboard) return 0;
    if (!seenTimestamp) return Math.min(items.length, 9);
    const seenTime = new Date(seenTimestamp).getTime();
    return Math.min(
      items.filter((item) => new Date(item.created_at).getTime() > seenTime)
        .length,
      9,
    );
  }, [isOwnDashboard, items, seenTimestamp]);

  // Special notifications belong to the logged user, so they count on any profile.
  const badgeCount = Math.min(unseenCount + special.unreadCount, 9);

  useEffect(() => onBadgeChange?.(badgeCount), [badgeCount, onBadgeChange]);

  const title = "Atividade";
  const buttonLabel = "Atividade";
  const emptyLabel = "Nenhuma atividade recente por enquanto.";
  const bellClass =
    "relative inline-flex h-11 w-11 items-center justify-center rounded-full text-brand-ink transition hover:bg-brand-ink/5 hover:text-brand-gold";
  const bellIcon = (
    <>
      <Bell size={20} />
      {badgeCount > 0 ? (
        <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-brand-gold text-[#0f172a] text-[10px] font-semibold flex items-center justify-center">
          +{badgeCount}
        </span>
      ) : null}
    </>
  );

  return (
    <div ref={containerRef} className={clsx("relative", open && "z-100")}>
      {/* Mobile opens the activities page (a link); desktop opens the popover. */}
      <Link
        {...activitiesPage.linkProps}
        onClick={(event) => {
          activitiesPage.linkProps.onClick(event);
          if (isOwnDashboard && items.length > 0) {
            const latest = items[0]?.created_at;
            if (latest) {
              writeSeenTimestamp(currentUserId, latest);
              setSeenTimestamp(latest);
            }
          }
        }}
        aria-label={onActivitiesPage ? "Fechar atividades" : buttonLabel}
        aria-current={onActivitiesPage ? "page" : undefined}
        title={buttonLabel}
        className={clsx(
          bellClass,
          "lg:hidden",
          onActivitiesPage && "bg-brand-gold/12 text-brand-gold!",
        )}
      >
        {bellIcon}
      </Link>
      <button
        type="button"
        onClick={() => {
          if (!open) notifyHeaderMenuOpen("activity");
          setOpen((current) => {
            const next = !current;
            if (next && isOwnDashboard && items.length > 0) {
              const latest = items[0]?.created_at;
              if (latest) {
                writeSeenTimestamp(currentUserId, latest);
                setSeenTimestamp(latest);
              }
            }
            return next;
          });
        }}
        aria-label={buttonLabel}
        title={buttonLabel}
        className={clsx(bellClass, "max-lg:hidden")}
      >
        {bellIcon}
      </button>

      {open ? (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 sm:hidden"
            onClick={() => setOpen(false)}
          />
          <div className="brand-paper fixed inset-x-4 top-[50%] z-110 w-auto max-h-[80vh] translate-y-[-50%] overflow-y-auto rounded-2xl border border-brand-line-navy bg-brand-panel shadow-[0_18px_60px_rgb(var(--brand-shade)/0.55)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[min(92vw,360px)] sm:max-h-[min(80vh,640px)] sm:translate-y-0">
            <SpecialNotificationsList
              notifications={special.notifications}
              unreadCount={special.unreadCount}
              onMarkRead={special.markRead}
              onMarkAllRead={() => special.markAllRead()}
              onNavigate={() => setOpen(false)}
            />
            <div className="px-4 py-3 border-b border-brand-line-soft text-xs uppercase tracking-[0.18em] text-brand-gold-alt">
              {title}
            </div>

            {isLoading ? (
              <div className="px-4 py-6 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-brand-text-muted">
                <Loader2 size={14} className="animate-spin" /> Carregando...
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-6 text-sm text-brand-text-muted">
                {emptyLabel}
              </div>
            ) : (
              <ul>
                {items.map((item) => {
                  const destination = activityDestination(item);
                  const rowClass =
                    "block w-full px-4 py-3 text-left transition-colors";
                  const row = (
                    <>
                      <p className="text-sm leading-relaxed text-brand-text">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-brand-text-muted">
                        {formatTimestamp(item.created_at)}
                      </p>
                    </>
                  );
                  return (
                    <li
                      key={item.id}
                      className="border-b border-brand-line-soft last:border-b-0"
                    >
                      {destination ? (
                        <Link
                          href={destination}
                          onClick={() => setOpen(false)}
                          className={`${rowClass} hover:bg-brand-ink/5`}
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
          </div>
        </>
      ) : null}
    </div>
  );
}
