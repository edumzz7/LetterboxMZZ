import { useState, useEffect } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link } from "wouter";
import {
  KeyRound,
  LogOut,
  Plus,
  Shield,
  Settings,
  Upload,
  Image as ImageIcon,
  UserRound,
} from "lucide-react";
import type { SessionUser, RankedUser } from "../../types";
import ProfileAvatarModal from "./ProfileAvatarModal";
import SuggestMovieModal from "./SuggestMovieModal";
import ChangePasswordModal from "./ChangePasswordModal";
import AdminPanel from "./AdminPanel";
import ShareReviewModal from "./ShareReviewModal";
import { HEADER_MENU_OPEN_EVENT } from "../../utils/constants";
import { notifyHeaderMenuOpen } from "../../utils/functions";
import { profileTabPath } from "../../utils/navigation";
import { THEME_OPTIONS, useTheme, type ThemePreference } from "../../hooks/useTheme";

interface UserDropdownMenuProps {
  session: SessionUser;
  currentRankedUser: RankedUser | undefined;
  users: RankedUser[];
  favoriteUserIds: string[];
  onLogout: () => void;
  avatarMutationPending: boolean;
  onSaveAvatar: (avatarId: string, displayName: string) => Promise<unknown>;
  onDeleteProfile: (currentPassword: string) => Promise<void>;
  deleteProfilePending?: boolean;
  onChangePassword: (
    userId: string,
    current: string,
    next: string,
  ) => Promise<void>;
  onAdminReset: (targetUsername: string, newPassword: string) => Promise<void>;
  adminUsername?: string;
}

export default function UserDropdownMenu({
  session,
  currentRankedUser,
  users,
  onLogout,
  avatarMutationPending,
  onSaveAvatar,
  onDeleteProfile,
  deleteProfilePending = false,
  onChangePassword,
  onAdminReset,
  adminUsername,
}: UserDropdownMenuProps) {
  const [activeModal, setActiveModal] = useState<
    | "avatar"
    | "suggest"
    | "changePassword"
    | "adminPanel"
    | "shareReview"
    | null
  >(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    const handleOtherHeaderMenu = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== "profile")
        setMenuOpen(false);
    };
    window.addEventListener(HEADER_MENU_OPEN_EVENT, handleOtherHeaderMenu);
    return () =>
      window.removeEventListener(HEADER_MENU_OPEN_EVENT, handleOtherHeaderMenu);
  }, []);

  const isAdmin = adminUsername && session.username === adminUsername;

  return (
    <>
      <DropdownMenu.Root
        open={menuOpen}
        onOpenChange={(open) => {
          if (open) notifyHeaderMenuOpen("profile");
          setMenuOpen(open);
        }}
      >
        <DropdownMenu.Trigger
          aria-label="Abrir opções do perfil"
          className="gear-trigger inline-flex h-11 w-11 items-center justify-center rounded-full text-brand-ink outline-none data-[state=open]:bg-brand-gold/12 data-[state=open]:text-brand-gold! transition hover:bg-brand-ink/5 hover:text-brand-gold focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0"
        >
          <Settings size={20} />
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="gear-menu z-80 min-w-60 bg-brand-panel border border-brand-line-navy rounded-md shadow-xl p-1 text-sm text-brand-text"
            sideOffset={8}
            align="end"
          >
            <DropdownMenu.Item asChild>
              <Link
                href={`/${session.username}`}
                className="block px-2 py-2 mb-1 border-b border-brand-line-navy cursor-pointer outline-none hover:bg-brand-gold/10 hover:text-brand-gold focus:bg-brand-gold/10 focus:text-brand-gold transition rounded"
                title="Ir para minha dashboard"
              >
                <p className="font-semibold">
                  {currentRankedUser?.display_name || session.username}
                </p>
                <p className="text-xs text-brand-text-muted mt-0.5 opacity-70 light:opacity-100">
                  @{session.username} • {currentRankedUser?.mcoins || 0} MCoins
                </p>
              </Link>
            </DropdownMenu.Item>

            {/* TODO: componentizar esse menu item pra nao repetir */}
            <DropdownMenu.Item
              onSelect={() => setTimeout(() => setActiveModal("avatar"), 50)}
              className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold transition"
            >
              <UserRound size={16} /> Editar Perfil
            </DropdownMenu.Item>

            <DropdownMenu.Item
              onSelect={() =>
                setTimeout(() => setActiveModal("shareReview"), 50)
              }
              className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold transition"
            >
              <ImageIcon size={16} /> Compartilhar Resenha
            </DropdownMenu.Item>

            <DropdownMenu.Item
              onSelect={() =>
                setTimeout(() => setActiveModal("changePassword"), 50)
              }
              className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold transition"
            >
              <KeyRound size={16} /> Alterar Senha
            </DropdownMenu.Item>

            <DropdownMenu.Item
              onSelect={() => setTimeout(() => setActiveModal("suggest"), 50)}
              className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold transition"
            >
              <Plus size={16} /> Indicar Filme
            </DropdownMenu.Item>

            <DropdownMenu.Item asChild>
              <Link
                href="/imports"
                className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold focus:bg-brand-gold/10 focus:text-brand-gold transition"
              >
                <Upload size={16} /> Importar dados
              </Link>
            </DropdownMenu.Item>

            <DropdownMenu.Separator className="h-px bg-brand-active my-1" />

            <DropdownMenu.RadioGroup
              value={theme}
              onValueChange={(value) => setTheme(value as ThemePreference)}
              aria-label="Aparência"
              className="grid grid-cols-3 gap-1"
            >
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <DropdownMenu.RadioItem
                  key={value}
                  value={value}
                  onSelect={(event) => event.preventDefault()}
                  className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-transparent px-1 py-1.5 text-xs outline-none transition hover:bg-brand-gold/10 focus:bg-brand-gold/10 data-[state=checked]:border-brand-gold data-[state=checked]:font-semibold data-[state=checked]:text-brand-gold"
                >
                  <Icon size={16} /> {label}
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>

            {isAdmin && (
              <>
                <DropdownMenu.Separator className="h-px bg-brand-active my-1" />
                <DropdownMenu.Item
                  onSelect={() =>
                    setTimeout(() => setActiveModal("adminPanel"), 50)
                  }
                  className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-brand-gold/10 hover:text-brand-gold transition"
                >
                  <Shield size={16} /> Painel Admin
                </DropdownMenu.Item>
              </>
            )}

            <DropdownMenu.Separator className="h-px bg-brand-active my-1" />

            <DropdownMenu.Item
              onSelect={onLogout}
              className="flex items-center gap-2 px-2 py-2 outline-none cursor-pointer rounded hover:bg-red-500/10 text-red-400 transition"
            >
              <LogOut size={16} /> Sair
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {currentRankedUser && (
        <ProfileAvatarModal
          currentAvatarId={currentRankedUser.avatar_id}
          currentDisplayName={currentRankedUser.display_name}
          isSaving={avatarMutationPending}
          onSave={onSaveAvatar}
          preferencesHref={profileTabPath(session.username, "dashboard")}
          onDeleteProfile={onDeleteProfile}
          isDeleting={deleteProfilePending}
          open={activeModal === "avatar"}
          onOpenChange={(open) => setActiveModal(open ? "avatar" : null)}
        />
      )}

      <ChangePasswordModal
        userId={session.id}
        open={activeModal === "changePassword"}
        onOpenChange={(open) => setActiveModal(open ? "changePassword" : null)}
        onChangePassword={onChangePassword}
      />

      <ShareReviewModal
        currentUserId={session.id}
        currentDisplayName={currentRankedUser?.display_name || session.username}
        open={activeModal === "shareReview"}
        onOpenChange={(open) => setActiveModal(open ? "shareReview" : null)}
      />

      <SuggestMovieModal
        currentUserId={session.id}
        users={users}
        open={activeModal === "suggest"}
        onOpenChange={(open) => setActiveModal(open ? "suggest" : null)}
      />

      {isAdmin && (
        <AdminPanel
          users={users}
          currentUserId={session.id}
          open={activeModal === "adminPanel"}
          onOpenChange={(open) => setActiveModal(open ? "adminPanel" : null)}
          onAdminReset={onAdminReset}
        />
      )}
    </>
  );
}
