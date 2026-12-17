import React, { useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, Share, StyleSheet } from "react-native";
import { Shield, Download, RotateCcw, CheckCircle2, XCircle, Eye } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { usePagination, PaginationControls } from "../components/PaginationControls";

type AdminTab = "overview" | "fssai" | "bloggers" | "moderation" | "festivals";

interface AdminScreenProps {
  onOpenStall: (stallId: string) => void;
  onExitConsole: () => void;
}

export function AdminScreen({ onOpenStall, onExitConsole }: AdminScreenProps) {
  const { theme } = useAppTheme();
  const {
    stalls,
    users,
    orders,
    fssaiRequests,
    bloggerApps,
    flaggedReviews,
    festivals,
    auditLogs,
    resolveFssaiRequest,
    resolveBloggerApp,
    resolveFlaggedReview,
    toggleStallFeatured,
    toggleStallSuspended,
    setUserStatus,
    toggleFestivalActive,
    exportAllJson,
    resetAllData,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  const pendingFssai = fssaiRequests.filter((r) => r.status === "pending").length;
  const pendingBloggers = bloggerApps.filter((a) => a.status === "pending").length;
  const pendingFlags = flaggedReviews.filter((f) => f.status === "pending").length;

  const {
    page: stallPage,
    setPage: setStallPage,
    totalPages: stallTotalPages,
    totalItems: stallTotalItems,
    pageSize: stallPageSize,
    paginatedItems: pagedStalls,
  } = usePagination(stalls, 5);

  const {
    page: logPage,
    setPage: setLogPage,
    totalPages: logTotalPages,
    totalItems: logTotalItems,
    pageSize: logPageSize,
    paginatedItems: pagedLogs,
  } = usePagination(auditLogs, 5);

  const handleExport = () => {
    const json = exportAllJson();
    Share.share({ message: json, title: "FoodiesLand Platform Snapshot JSON" }).catch(() => {});
  };

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview & Telemetry" },
    { id: "fssai", label: "FSSAI & Stalls", count: pendingFssai },
    { id: "bloggers", label: "Bloggers", count: pendingBloggers },
    { id: "moderation", label: "Moderation", count: pendingFlags },
    { id: "festivals", label: "Festivals & Logs" },
  ];

  const nonAdminUsers = useMemo(() => users.filter((u) => u.role !== "admin"), [users]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* Dedicated Admin Console Top Bar */}
      <View style={[styles.studioBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.studioTopRow}>
          <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
            <Shield size={13} color={theme.primary} />
            <Text style={[styles.badgeText, { color: theme.primary }]}>ADMIN CONSOLE</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <Pressable
              onPress={handleExport}
              style={[styles.iconBtn, { backgroundColor: theme.background, borderColor: theme.border }]}
            >
              <Download size={13} color={theme.foreground} />
              <Text style={{ fontSize: 11, fontWeight: "700", color: theme.foreground }}>Export</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                await resetAllData();
                setNotice("All platform data reset to default seed state.");
              }}
              style={[styles.iconBtn, { backgroundColor: theme.destructive, borderColor: theme.destructive }]}
            >
              <RotateCcw size={13} color={theme.white} />
              <Text style={{ fontSize: 11, fontWeight: "800", color: theme.white }}>Reset</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                style={[
                  styles.subTab,
                  {
                    backgroundColor: active ? theme.primary : theme.secondary,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: active ? theme.primaryForeground : theme.foreground,
                  }}
                >
                  {t.label}
                  {typeof t.count === "number" && t.count > 0 ? ` (${t.count})` : ""}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={onExitConsole}
            style={[styles.subTab, { backgroundColor: theme.background, borderColor: theme.border }]}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: theme.mutedForeground }}>
              Public View
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {notice ? (
          <View style={[styles.notice, { backgroundColor: theme.secondary, borderColor: theme.primary }]}>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: "700" }}>{notice}</Text>
          </View>
        ) : null}

        {tab === "overview" ? (
          <>
            <View style={styles.kpiGrid}>
              {[
                { label: "Total Stalls", val: stalls.length },
                { label: "Users", val: users.length },
                { label: "Total Orders", val: orders.length },
                { label: "Pending Flags", val: pendingFlags },
              ].map((k) => (
                <View
                  key={k.label}
                  style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <Text style={[styles.kpiVal, { color: theme.primary }]}>{k.val}</Text>
                  <Text style={[styles.kpiLabel, { color: theme.mutedForeground }]}>{k.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>User Accounts</Text>
            {nonAdminUsers.slice(0, 6).map((u) => (
              <View
                key={u.id}
                style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>
                    {u.name} ({u.role.toUpperCase()})
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                    {u.email} • Status: {u.status || "active"}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    setUserStatus(u.id, u.status === "suspended" ? "active" : "suspended")
                  }
                  style={[
                    styles.pillBtn,
                    {
                      backgroundColor: u.status === "suspended" ? theme.secondary : theme.amberBg,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "800",
                      color: u.status === "suspended" ? theme.primary : theme.warning,
                    }}
                  >
                    {u.status === "suspended" ? "Activate" : "Suspend"}
                  </Text>
                </Pressable>
              </View>
            ))}
          </>
        ) : null}

        {tab === "fssai" ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              FSSAI Verification Queue ({fssaiRequests.length})
            </Text>
            {fssaiRequests.map((req) => (
              <View key={req.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>{req.stallName}</Text>
                  <Text style={{ fontSize: 11, fontWeight: "800", color: theme.primary }}>
                    {req.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                  Owner: {req.ownerName} • License: {req.licenseNo}
                </Text>
                {req.status === "pending" ? (
                  <View style={styles.btnRow}>
                    <Pressable
                      onPress={() => resolveFssaiRequest(req.id, true)}
                      style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    >
                      <CheckCircle2 size={14} color={theme.white} />
                      <Text style={styles.whiteBtnText}>Approve</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => resolveFssaiRequest(req.id, false, "Needs renewal document")}
                      style={[styles.actionBtn, { backgroundColor: theme.destructive }]}
                    >
                      <XCircle size={14} color={theme.white} />
                      <Text style={styles.whiteBtnText}>Reject</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}

            <Text style={[styles.sectionTitle, { color: theme.foreground, marginTop: 6 }]}>
              Stalls Registry ({stalls.length})
            </Text>
            {pagedStalls.map((s) => (
              <View key={s.id} style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>{s.name}</Text>
                  <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                    {s.uniqueCode} • ★ {s.rating} • {s.isSuspended ? "SUSPENDED" : "ACTIVE"}
                  </Text>
                </View>
                <Pressable
                  onPress={() => onOpenStall(s.id)}
                  style={[styles.pillBtn, { backgroundColor: theme.secondary }]}
                >
                  <Eye size={13} color={theme.primary} />
                </Pressable>
                <Pressable
                  onPress={() => toggleStallFeatured(s.id)}
                  style={[
                    styles.pillBtn,
                    { backgroundColor: s.isFeatured ? theme.primary : theme.secondary },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: s.isFeatured ? theme.white : theme.primary,
                    }}
                  >
                    {s.isFeatured ? "Featured" : "Feature"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => toggleStallSuspended(s.id)}
                  style={[
                    styles.pillBtn,
                    { backgroundColor: s.isSuspended ? theme.secondary : theme.destructiveBg },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: s.isSuspended ? theme.primary : theme.destructive,
                    }}
                  >
                    {s.isSuspended ? "Restore" : "Suspend"}
                  </Text>
                </Pressable>
              </View>
            ))}

            <PaginationControls
              page={stallPage}
              totalPages={stallTotalPages}
              totalItems={stallTotalItems}
              pageSize={stallPageSize}
              onPageChange={setStallPage}
              label="stalls"
            />
          </>
        ) : null}

        {tab === "bloggers" ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              Blogger Verification Applications ({bloggerApps.length})
            </Text>
            {bloggerApps.map((app) => (
              <View key={app.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>
                    {app.userName} ({app.handle})
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: "800", color: theme.primary }}>
                    {app.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                  {app.city} • {app.bio}
                </Text>
                {app.status === "pending" ? (
                  <View style={styles.btnRow}>
                    <Pressable
                      onPress={() => resolveBloggerApp(app.id, true)}
                      style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    >
                      <Text style={styles.whiteBtnText}>Approve Blogger</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => resolveBloggerApp(app.id, false)}
                      style={[styles.actionBtn, { backgroundColor: theme.destructive }]}
                    >
                      <Text style={styles.whiteBtnText}>Reject</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {tab === "moderation" ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              Flagged Reviews Queue ({flaggedReviews.length})
            </Text>
            {flaggedReviews.map((flag) => (
              <View key={flag.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>{flag.stallName}</Text>
                  <Text style={{ fontSize: 11, fontWeight: "800", color: theme.warning }}>
                    {flag.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, color: theme.foreground }}>
                  &ldquo;{flag.reviewComment}&rdquo; — {flag.reviewAuthor}
                </Text>
                <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                  Reason: {flag.reason} (Reported by {flag.reportedByName})
                </Text>
                {flag.status === "pending" ? (
                  <View style={styles.btnRow}>
                    <Pressable
                      onPress={() => resolveFlaggedReview(flag.id, true)}
                      style={[styles.actionBtn, { backgroundColor: theme.destructive }]}
                    >
                      <Text style={styles.whiteBtnText}>Hide Review</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => resolveFlaggedReview(flag.id, false)}
                      style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    >
                      <Text style={styles.whiteBtnText}>Dismiss Flag</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {tab === "festivals" ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>Festival Banners</Text>
            {festivals.map((fest) => (
              <View key={fest.id} style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: theme.foreground }]}>{fest.name}</Text>
                  <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                    {fest.city} • {fest.startDate} to {fest.endDate}
                  </Text>
                </View>
                <Pressable
                  onPress={() => toggleFestivalActive(fest.id)}
                  style={[
                    styles.pillBtn,
                    { backgroundColor: fest.isActive ? theme.primary : theme.secondary },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "800",
                      color: fest.isActive ? theme.white : theme.foreground,
                    }}
                  >
                    {fest.isActive ? "Active" : "Inactive"}
                  </Text>
                </Pressable>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { color: theme.foreground, marginTop: 6 }]}>
              Audit Logs ({auditLogs.length})
            </Text>
            {pagedLogs.map((log) => (
              <View key={log.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.rowTitle, { color: theme.foreground }]}>{log.action}</Text>
                <Text style={{ fontSize: 12, color: theme.foreground }}>{log.summary}</Text>
                <Text style={[styles.rowSub, { color: theme.mutedForeground }]}>
                  By {log.actorName} ({log.actorRole})
                </Text>
              </View>
            ))}
            <PaginationControls
              page={logPage}
              totalPages={logTotalPages}
              totalItems={logTotalItems}
              pageSize={logPageSize}
              onPageChange={setLogPage}
              label="audit logs"
            />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  studioBar: { borderBottomWidth: 1, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, gap: 10 },
  studioTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontWeight: "800" },
  iconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  subTab: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  body: { padding: 14, gap: 10, paddingBottom: 34 },
  notice: { borderRadius: 12, borderWidth: 1, padding: 10 },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  kpiCard: { width: "48.3%", borderRadius: 16, borderWidth: 1, padding: 14, gap: 2 },
  kpiVal: { fontSize: 22, fontWeight: "900" },
  kpiLabel: { fontSize: 11, fontWeight: "700" },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
  card: { borderRadius: 16, borderWidth: 1, padding: 12, gap: 8 },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  rowTitle: { fontSize: 13, fontWeight: "800" },
  rowSub: { fontSize: 11, marginTop: 1 },
  pillBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  btnRow: { flexDirection: "row", gap: 8, marginTop: 2 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  whiteBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
});
