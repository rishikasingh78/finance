import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Camera, CheckCircle2, Loader2, Mail, Pencil, Trash2, User as UserIcon, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(60, { message: "Name must be 60 characters or fewer" }),
  email: z
    .string()
    .trim()
    .email({ message: "Enter a valid email address" })
    .max(120, { message: "Email is too long" }),
});

const MAX_AVATAR_BYTES = 1024 * 1024 * 2; // 2MB

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [errors, setErrors] = useState<{ name?: string; email?: string; avatar?: string }>({});
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // Sync local form when user changes (login switch, etc.)
  useEffect(() => {
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
    setAvatar(user?.avatar);
  }, [user]);

  const initials = useMemo(
    () =>
      (user?.name ?? "U")
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
    [user?.name]
  );

  if (!user) return null;

  const startEdit = () => {
    setName(user.name);
    setEmail(user.email);
    setAvatar(user.avatar);
    setErrors({});
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setErrors({});
    setName(user.name);
    setEmail(user.email);
    setAvatar(user.avatar);
  };

  const onPickFile = () => fileRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // reset so same file can be re-picked
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      setErrors((p) => ({ ...p, avatar: "Please select an image file" }));
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErrors((p) => ({ ...p, avatar: "Image must be 2MB or smaller" }));
      return;
    }

    setErrors((p) => ({ ...p, avatar: undefined }));
    setSaving(true);
    try {
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
      if (upErr) throw upErr;

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = `${data.publicUrl}?t=${Date.now()}`; // cache-bust
      setAvatar(publicUrl);
      toast.success("Photo uploaded");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not upload photo";
      setErrors((p) => ({ ...p, avatar: msg }));
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const onRemovePhoto = async () => {
    setErrors((p) => ({ ...p, avatar: undefined }));
    try {
      setSaving(true);
      // Best-effort: clear stored files in this user's folder
      if (user) {
        const { data: files } = await supabase.storage.from("avatars").list(user.id);
        if (files && files.length > 0) {
          await supabase.storage
            .from("avatars")
            .remove(files.map((f) => `${user.id}/${f.name}`));
        }
      }
      setAvatar(undefined);
      await updateProfile({ avatar: undefined });
      toast.success("Profile photo removed");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not remove photo";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse({ name, email });
    if (!parsed.success) {
      const fieldErrors: typeof errors = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as "name" | "email";
        fieldErrors[k] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ name: parsed.data.name, email: parsed.data.email, avatar });
      toast.success("Profile updated successfully");
      setEditing(false);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 3500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save profile";
      toast.error(msg);
      if (msg.toLowerCase().includes("email")) setErrors((p) => ({ ...p, email: msg }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-4xl mx-auto">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Your profile</h1>
        <p className="mt-1 text-muted-foreground">Manage how you appear inside Finware.</p>
      </div>

      {justSaved && (
        <div
          role="status"
          className="mt-6 flex items-center gap-3 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success animate-fade-in"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Your profile changes were saved.</span>
        </div>
      )}

      <div className="mt-6 glass-card overflow-hidden rounded-2xl">
        {/* Banner */}
        <div className="relative h-32 bg-gradient-primary sm:h-40">
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(at_30%_30%,white_0px,transparent_50%)]" />
        </div>

        <div className="px-6 pb-6 sm:px-8">
          {/* Avatar block */}
          <div className="-mt-14 flex flex-col items-start gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              <div className="relative">
                <Avatar className="h-28 w-28 rounded-full border-4 border-background shadow-elegant sm:h-32 sm:w-32">
                  {avatar && <AvatarImage src={avatar} alt={user.name} className="object-cover" />}
                  <AvatarFallback className="bg-gradient-secondary text-2xl font-semibold text-secondary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                {editing && (
                  <button
                    type="button"
                    onClick={onPickFile}
                    aria-label="Change profile picture"
                    className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elegant transition-transform hover:scale-105"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFileChange}
                />
              </div>

              {!editing && (
                <div className="pb-1">
                  <h2 className="font-display text-2xl font-bold tracking-tight">{user.name}</h2>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    {user.email}
                  </p>
                </div>
              )}
            </div>

            {!editing && (
              <Button
                onClick={startEdit}
                className="bg-gradient-primary shadow-elegant rounded-xl h-11 gap-2"
              >
                <Pencil className="h-4 w-4" />
                Edit profile
              </Button>
            )}
          </div>

          {/* Body */}
          {!editing ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoRow icon={UserIcon} label="Full name" value={user.name} />
              <InfoRow icon={Mail} label="Email address" value={user.email} />
            </div>
          ) : (
            <form onSubmit={onSave} className="mt-8 space-y-5">
              {errors.avatar && (
                <p className="text-sm font-medium text-destructive">{errors.avatar}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 rounded-xl"
                    aria-invalid={!!errors.name}
                    maxLength={60}
                    autoComplete="name"
                  />
                  {errors.name && <p className="text-xs font-medium text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl"
                    aria-invalid={!!errors.email}
                    maxLength={120}
                    autoComplete="email"
                  />
                  {errors.email && <p className="text-xs font-medium text-destructive">{errors.email}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">
                  Tip: tap the camera icon on your photo to upload a new one (max 2MB).
                </p>
                {avatar && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onRemovePhoto}
                    disabled={saving}
                    className="rounded-xl gap-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove photo
                  </Button>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-5 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={cancelEdit}
                  className="rounded-xl gap-2"
                  disabled={saving}
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-gradient-primary shadow-elegant rounded-xl gap-2"
                  disabled={saving}
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Account actions */}
      <div className="mt-6 glass-card rounded-2xl p-6">
        <h3 className="font-display text-lg font-semibold">Account</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign out of Finware on this device. Your data stays saved locally.
        </p>
        <Button
          variant="outline"
          className="mt-4 rounded-xl"
          onClick={async () => {
            await logout();
            navigate("/login");
          }}
        >
          Log out
        </Button>
      </div>
    </div>
  );
};

const InfoRow = ({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) => (
  <div className="rounded-xl border border-border/60 bg-card/40 p-4">
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
    <p className="mt-1.5 break-all font-medium">{value}</p>
  </div>
);

export default Profile;
