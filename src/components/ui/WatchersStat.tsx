import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Link } from "wouter";
import type { RankedUser } from "../../types";
import AvatarDisplay from "../layout/AvatarDisplay";

interface WatchersStatProps {
  label: string;
  count: number;
  watchers: RankedUser[];
}

const columnClass =
  "col-span-2 border-t border-brand-line-soft pt-3 text-center sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 flex flex-col justify-center";

export default function WatchersStat({
  label,
  count,
  watchers,
}: WatchersStatProps) {
  const content = (
    <>
      <span className="text-[10px] uppercase tracking-widest text-brand-text-muted block">
        {label}
      </span>
      <span className="text-xl font-light text-brand-text mt-1">
        {count} {count === 1 ? "membro" : "membros"}
      </span>
    </>
  );

  // Sem nomes para mostrar (ninguém viu, ou a lista ainda não chegou), é só o número.
  if (watchers.length === 0)
    return <div className={columnClass}>{content}</div>;

  return (
    <Dialog.Root>
      <Dialog.Trigger
        title="Ver quem assistiu"
        className={`${columnClass} cursor-pointer [&>span:last-child]:underline [&>span:last-child]:decoration-brand-gold/50 [&>span:last-child]:underline-offset-4 hover:[&>span:last-child]:text-brand-gold focus-visible:outline-2 focus-visible:outline-brand-gold`}
      >
        {content}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-[50%] top-[50%] z-50 flex max-h-[80vh] w-[92vw] max-w-sm translate-x-[-50%] translate-y-[-50%] flex-col rounded-2xl border border-brand-gold/10 bg-brand-panel p-6 shadow-2xl focus:outline-none"
        >
          <Dialog.Title className="pr-8 text-lg font-light tracking-wide text-brand-gold">
            {label}
          </Dialog.Title>
          <Dialog.Close className="absolute right-4 top-4 cursor-pointer rounded-full p-2 text-brand-text-muted transition-all hover:bg-brand-inner hover:text-brand-gold">
            <X size={16} />
            <span className="sr-only">Fechar</span>
          </Dialog.Close>
          <ul className="mt-4 flex-1 space-y-1 overflow-y-auto">
            {watchers.map((watcher) => (
              <li key={watcher.id}>
                <Link
                  href={`/${watcher.username}`}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-brand-ink/5"
                >
                  <AvatarDisplay avatarId={watcher.avatar_id} />
                  <span className="min-w-0 truncate text-sm text-brand-text">
                    {watcher.display_name || watcher.username}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
