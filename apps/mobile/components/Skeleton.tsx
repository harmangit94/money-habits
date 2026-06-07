import { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/lib/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = radius.sm, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 750, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: colors.surface }, { opacity }, style]}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header skeleton */}
      <View style={{ backgroundColor: '#6366f1', padding: spacing.lg, paddingTop: 60, paddingBottom: spacing.xl, gap: spacing.md }}>
        <Skeleton width={120} height={14} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
        <Skeleton width={180} height={28} borderRadius={6} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm }}>
          <View style={{ gap: 6 }}>
            <Skeleton width={100} height={12} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
            <Skeleton width={120} height={22} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
          </View>
          <View style={{ gap: 6, alignItems: 'flex-end' }}>
            <Skeleton width={80} height={12} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
            <Skeleton width={100} height={22} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
          </View>
        </View>
      </View>

      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        {/* Summary cards grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ flex: 1, minWidth: '45%', backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
              <Skeleton width={36} height={36} borderRadius={radius.sm} />
              <Skeleton width="60%" height={20} />
              <Skeleton width="80%" height={12} />
            </View>
          ))}
        </View>

        {/* Weekly budget skeleton */}
        <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Skeleton width={36} height={36} borderRadius={radius.sm} />
            <View style={{ flex: 1, gap: 6 }}>
              <Skeleton width="40%" height={14} />
              <Skeleton width="60%" height={12} />
            </View>
          </View>
          <Skeleton width="100%" height={8} borderRadius={4} />
        </View>

        {/* Bills section skeleton */}
        <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md }}>
          <Skeleton width={120} height={14} />
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Skeleton width={8} height={8} borderRadius={4} />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="50%" height={13} />
                <Skeleton width="35%" height={11} />
              </View>
              <Skeleton width={60} height={13} />
            </View>
          ))}
        </View>

        {/* Recent expenses skeleton */}
        <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md }}>
          <Skeleton width={140} height={14} />
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.border }}>
              <Skeleton width={8} height={8} borderRadius={4} />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="55%" height={13} />
                <Skeleton width="40%" height={11} />
              </View>
              <Skeleton width={70} height={13} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
