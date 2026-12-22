import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/dashboard/avatar";
import { InstallApp } from "@/components/dashboard/install-app";
import { PageTitle, Panel } from "@/components/dashboard/panel";
import { ThemeChoice } from "@/components/dashboard/theme-choice";
import { ActionButton, ActionForm, SelectField, TextField } from "@/components/ui/action-form";
import { changePassword, saveName } from "@/lib/auth/profile-actions";
import { getSession } from "@/lib/auth/session";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validate";
import { requireDb } from "@/lib/db/open";
import { incomeKinds } from "@/lib/income";
import { savePreferences } from "@/lib/money/actions";
import { getAccounts, getProfile } from "@/lib/money/data";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const db = await requireDb();
  const user = (await getSession()) ?? redirect("/login");
  const [accounts, { defaultAccount, usualIncome }] = await Promise.all([getAccounts(db), getProfile(db)]);
  return (
    <>
      <PageTitle title="Profile" />
      <div className="grid items-start gap-4 min-[1201px]:grid-cols-2">
        <Panel id="you" title="You">
          <div className="mb-5 flex items-center gap-4">
            <Avatar name={user.name} className="size-16 text-xl" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{user.name}</p>
              <p className="truncate text-[15px] text-mute">{user.email}</p>
            </div>
          </div>
          <ActionForm action={saveName}>
            <TextField name="name" label="Name" autoComplete="name" maxLength={60} defaultValue={user.name} />
            <ActionButton className="justify-self-start">Save name</ActionButton>
          </ActionForm>
        </Panel>

        <Panel id="password" title="Password">
          <ActionForm action={changePassword}>
            {/* Tells a password manager which login to update. */}
            <input type="text" name="username" autoComplete="username" value={user.email} readOnly hidden />
            <TextField
              name="currentPassword"
              type="password"
              label="Current password"
              autoComplete="current-password"
            />
            <TextField
              name="newPassword"
              type="password"
              label="New password"
              autoComplete="new-password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters. Your other devices are logged out within the hour.`}
            />
            <ActionButton className="justify-self-start">Change password</ActionButton>
          </ActionForm>
        </Panel>

        <Panel id="preferences" title="Preferences">
          <div className="grid gap-6">
            <ThemeChoice />
            <ActionForm action={savePreferences}>
              <SelectField
                name="usualIncome"
                label="How money reaches you"
                options={incomeKinds.map(({ value, label }) => ({ value, label }))}
                defaultValue={usualIncome}
              />
              {accounts.length > 1 && (
                <SelectField
                  name="defaultAccount"
                  label="Account to start with"
                  options={accounts.map(({ id, name }) => ({ value: id, label: name }))}
                  defaultValue={accounts.some(({ id }) => id === defaultAccount) ? defaultAccount! : accounts[0].id}
                />
              )}
              <p className="-mt-2 text-sm text-mute">Already chosen for you when you add a transaction.</p>
              <ActionButton className="justify-self-start">Save preferences</ActionButton>
            </ActionForm>
            <p className="text-[15px] text-ink-2">
              Your next income date and tax rate are in{" "}
              <Link href="/dashboard/settings" className="font-semibold underline underline-offset-3">
                Settings
              </Link>
              .
            </p>
          </div>
        </Panel>

        <Panel id="install" title="Install the app">
          <InstallApp />
        </Panel>
      </div>
    </>
  );
}
