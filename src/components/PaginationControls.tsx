import React, { useState, useMemo, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";

export function usePagination<T>(items: T[], pageSize = 6) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const safePage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    setPage,
    totalPages,
    totalItems: items.length,
    pageSize,
    paginatedItems,
  };
}

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  label?: string;
}

export function PaginationControls({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  label = "items",
}: PaginationControlsProps) {
  const { theme } = useAppTheme();

  if (totalItems === 0 || totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pages.push(p);
    }
  }

  return (
    <View style={[styles.container, { borderColor: theme.border, backgroundColor: theme.card }]}>
      <Text style={[styles.countText, { color: theme.mutedForeground }]}>
        Showing <Text style={{ color: theme.foreground, fontWeight: "700" }}>{start}-{end}</Text> of{" "}
        <Text style={{ color: theme.foreground, fontWeight: "700" }}>{totalItems}</Text> {label}
      </Text>

      <View style={styles.controlsRow}>
        <Pressable
          onPress={() => page > 1 && onPageChange(page - 1)}
          disabled={page <= 1}
          style={[
            styles.navBtn,
            {
              borderColor: theme.border,
              backgroundColor: theme.secondary,
              opacity: page <= 1 ? 0.45 : 1,
            },
          ]}
        >
          <ChevronLeft size={16} color={theme.foreground} />
        </Pressable>

        {pages.map((p, idx) => {
          const prev = pages[idx - 1];
          const showDots = prev && p - prev > 1;
          const active = p === page;
          return (
            <React.Fragment key={p}>
              {showDots ? (
                <Text style={[styles.dots, { color: theme.mutedForeground }]}>…</Text>
              ) : null}
              <Pressable
                onPress={() => onPageChange(p)}
                style={[
                  styles.pageBtn,
                  {
                    backgroundColor: active ? theme.primary : theme.secondary,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pageText,
                    { color: active ? theme.primaryForeground : theme.foreground },
                  ]}
                >
                  {p}
                </Text>
              </Pressable>
            </React.Fragment>
          );
        })}

        <Pressable
          onPress={() => page < totalPages && onPageChange(page + 1)}
          disabled={page >= totalPages}
          style={[
            styles.navBtn,
            {
              borderColor: theme.border,
              backgroundColor: theme.secondary,
              opacity: page >= totalPages ? 0.45 : 1,
            },
          ]}
        >
          <ChevronRight size={16} color={theme.foreground} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  countText: { fontSize: 12 },
  controlsRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageBtn: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageText: { fontSize: 12, fontWeight: "700" },
  dots: { fontSize: 12, paddingHorizontal: 2 },
});
