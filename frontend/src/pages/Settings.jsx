import { useState } from "react";
import { User as UserIcon, Lock, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
    const { user, updateUser, logout } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState(user?.name || "");
    const [profileMsg, setProfileMsg] = useState("");
    const [profileError, setProfileError] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passwordMsg, setPasswordMsg] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setProfileError("");
        setProfileMsg("");
        if (!name.trim()) {
            setProfileError("Name is required.");
            return;
        }
        setSavingProfile(true);
        try {
            const { data } = await api.put("/auth/me", { name: name.trim() });
            updateUser({ name: data.name });
            setProfileMsg("Profile updated.");
        } catch (err) {
            setProfileError(err.response?.data?.message || "Could not update profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSave = async (e) => {
        e.preventDefault();
        setPasswordError("");
        setPasswordMsg("");
        if (newPassword.length < 6) {
            setPasswordError("New password must be at least 6 characters.");
            return;
        }
        setSavingPassword(true);
        try {
            await api.put("/auth/password", { currentPassword, newPassword });
            setPasswordMsg("Password updated successfully.");
            setCurrentPassword("");
            setNewPassword("");
        } catch (err) {
            setPasswordError(err.response?.data?.message || "Could not update password.");
        } finally {
            setSavingPassword(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[700px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Settings</h1>
                    <p className="text-sm text-ink-muted mt-1">Manage your account preferences.</p>
                </div>

                <div className="bg-surface border border-border rounded-xl p-5 mb-5">
                    <div className="flex items-center gap-2 mb-4">
                        <UserIcon size={16} className="text-brand" />
                        <h2 className="text-sm font-display font-semibold text-ink-primary">Profile</h2>
                    </div>

                    <form onSubmit={handleProfileSave} className="space-y-4">
                        <div>
                            <label className="block text-xs font-mono text-ink-muted mb-1.5">Name</label>
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-ink-muted mb-1.5">Email</label>
                            <input
                                value={user?.email || ""}
                                disabled
                                className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm text-ink-faint outline-none cursor-not-allowed"
                            />
                            <p className="text-[11px] text-ink-faint mt-1">Email can't be changed.</p>
                        </div>

                        {profileError && <p className="text-sm text-signal-down">{profileError}</p>}
                        {profileMsg && <p className="text-sm text-signal-up">{profileMsg}</p>}

                        <button
                            type="submit"
                            disabled={savingProfile}
                            className="px-4 py-2 rounded-md bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors disabled:opacity-50"
                        >
                            {savingProfile ? "Saving..." : "Save changes"}
                        </button>
                    </form>
                </div>

                <div className="bg-surface border border-border rounded-xl p-5 mb-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Lock size={16} className="text-brand" />
                        <h2 className="text-sm font-display font-semibold text-ink-primary">Change password</h2>
                    </div>

                    <form onSubmit={handlePasswordSave} className="space-y-4">
                        <div>
                            <label className="block text-xs font-mono text-ink-muted mb-1.5">Current password</label>
                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-ink-muted mb-1.5">New password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
                            />
                        </div>

                        {passwordError && <p className="text-sm text-signal-down">{passwordError}</p>}
                        {passwordMsg && <p className="text-sm text-signal-up">{passwordMsg}</p>}

                        <button
                            type="submit"
                            disabled={savingPassword}
                            className="px-4 py-2 rounded-md bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors disabled:opacity-50"
                        >
                            {savingPassword ? "Updating..." : "Update password"}
                        </button>
                    </form>
                </div>

                <div className="bg-surface border border-signal-down/20 rounded-xl p-5">
                    <h2 className="text-sm font-display font-semibold text-signal-down mb-2">Log out</h2>
                    <p className="text-xs text-ink-muted mb-3">Sign out of your account on this device.</p>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-md border border-signal-down/30 text-signal-down text-sm font-medium hover:bg-signal-down/10 transition-colors"
                    >
                        <LogOut size={14} />
                        Log out
                    </button>
                </div>
            </main>
        </div>
    );
}