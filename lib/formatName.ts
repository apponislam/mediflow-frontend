const NAME_PREFIXES = new Set([
    "md",
    "mst",
    "dr",
    "prof",
    "mr",
    "mrs",
    "ms",
    "miss",
    "sk",
    "engr",
]);

/**
 * Returns a natural short display name:
 * - "Md. Appon Islam" -> "Md. Appon"
 * - "Dr. Farhana Kabir" -> "Dr. Farhana"
 * - "Appon Islam" -> "Appon"
 */
export function getDisplayFirstName(name: string, fallback = "Account"): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return fallback;

    const first = parts[0];
    const normalizedFirst = first.replace(/\.+$/, "").toLowerCase();

    if (parts.length > 1 && (first.endsWith(".") || NAME_PREFIXES.has(normalizedFirst))) {
        return `${first} ${parts[1]}`;
    }

    return first;
}
