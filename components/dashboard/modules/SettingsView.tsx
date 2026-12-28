"use client";

import { useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { currentUser, updateUserState } from "@/redux/features/auth/authSlice";
import {
    useChangePasswordMutation,
    useUpdateEmailMutation,
    useUpdateProfileMutation,
} from "@/redux/features/auth/authApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";

export function SettingsView() {
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);

    const [updateProfile, { isLoading: isSavingProfile }] = useUpdateProfileMutation();
    const [changePassword, { isLoading: isChangingPass }] = useChangePasswordMutation();
    const [updateEmail, { isLoading: isUpdatingEmail }] = useUpdateEmailMutation();

    // Profile state
    const [name, setName] = useState(user?.name ?? "");
    const [phone, setPhone] = useState(user?.phone ?? "");
    const [profileMsg, setProfileMsg] = useState<string | null>(null);
    const [profileErr, setProfileErr] = useState<string | null>(null);

    // Password state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passMsg, setPassMsg] = useState<string | null>(null);
    const [passErr, setPassErr] = useState<string | null>(null);

    // Email update state
    const [newEmail, setNewEmail] = useState("");
    const [emailPassword, setEmailPassword] = useState("");
    const [emailMsg, setEmailMsg] = useState<string | null>(null);
    const [emailErr, setEmailErr] = useState<string | null>(null);

    const handleSaveProfile = async (event: FormEvent) => {
        event.preventDefault();
        setProfileMsg(null);
        setProfileErr(null);
        try {
            const res = await updateProfile({
                name: name.trim(),
                phone: phone.trim() || null,
            }).unwrap();
            dispatch(updateUserState(res.data));
            setProfileMsg(res.message || "Profile updated.");
        } catch (err) {
            setProfileErr(parseApiError(err, "Unable to update profile.").message);
        }
    };

    const handleChangePassword = async (event: FormEvent) => {
        event.preventDefault();
        setPassMsg(null);
        setPassErr(null);
        try {
            const res = await changePassword({
                currentPassword,
                newPassword,
            }).unwrap();
            setCurrentPassword("");
            setNewPassword("");
            setPassMsg(res.message || "Password changed successfully.");
        } catch (err) {
            setPassErr(parseApiError(err, "Unable to change password.").message);
        }
    };

    const handleUpdateEmail = async (event: FormEvent) => {
        event.preventDefault();
        setEmailMsg(null);
        setEmailErr(null);
        try {
            const res = await updateEmail({
                email: newEmail.trim().toLowerCase(),
                password: emailPassword,
            }).unwrap();
            setNewEmail("");
            setEmailPassword("");
            setEmailMsg(
                res.message || "Verification link sent to your new email address."
            );
        } catch (err) {
            setEmailErr(parseApiError(err, "Unable to update email.").message);
        }
    };

    return (
        <div className="max-w-3xl space-y-8">
            <PageHeader
                eyebrow="Account"
                title="Settings"
                description="Manage your profile details, password, and verified email address."
            />

            {/* Profile form */}
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-[17px] font-medium text-foreground">Profile details</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                    Update how your name and phone number appear across branches.
                </p>

                <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-6 space-y-4">
                    {profileErr && <FormAlert variant="error">{profileErr}</FormAlert>}
                    {profileMsg && <FormAlert variant="success">{profileMsg}</FormAlert>}
                    <FormField
                        id="set-name"
                        label="Full name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <FormField
                        id="set-phone"
                        label="Phone number"
                        type="tel"
                        placeholder="e.g. +880 1XXX-XXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    <div className="max-w-xs pt-1">
                        <AuthSubmitButton loading={isSavingProfile} loadingText="Saving...">
                            Save profile
                        </AuthSubmitButton>
                    </div>
                </form>
            </section>

            {/* Change password form */}
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-[17px] font-medium text-foreground">Change password</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                    Choose a strong password with at least 8 characters.
                </p>

                <form onSubmit={(e) => void handleChangePassword(e)} className="mt-6 space-y-4">
                    {passErr && <FormAlert variant="error">{passErr}</FormAlert>}
                    {passMsg && <FormAlert variant="success">{passMsg}</FormAlert>}
                    <PasswordInput
                        id="set-cur-pass"
                        label="Current password"
                        required
                        placeholder="Enter your current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <PasswordInput
                        id="set-new-pass"
                        label="New password"
                        required
                        showStrength
                        placeholder="Create a new password (min. 8 characters)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <div className="max-w-xs pt-1">
                        <AuthSubmitButton loading={isChangingPass} loadingText="Updating...">
                            Update password
                        </AuthSubmitButton>
                    </div>
                </form>
            </section>

            {/* Update email form */}
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-[17px] font-medium text-foreground">Email address</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                    Current email:{" "}
                    <span className="font-medium text-foreground">{user?.email ?? "—"}</span>
                </p>

                <form onSubmit={(e) => void handleUpdateEmail(e)} className="mt-6 space-y-4">
                    {emailErr && <FormAlert variant="error">{emailErr}</FormAlert>}
                    {emailMsg && <FormAlert variant="success">{emailMsg}</FormAlert>}
                    <FormField
                        id="set-new-email"
                        label="New email address"
                        type="email"
                        required
                        placeholder="Enter your new email address"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                    />
                    <PasswordInput
                        id="set-email-pass"
                        label="Confirm with current password"
                        required
                        placeholder="Enter your current password"
                        value={emailPassword}
                        onChange={(e) => setEmailPassword(e.target.value)}
                    />
                    <div className="max-w-xs pt-1">
                        <AuthSubmitButton loading={isUpdatingEmail} loadingText="Sending...">
                            Request email update
                        </AuthSubmitButton>
                    </div>
                </form>
            </section>
        </div>
    );
}
