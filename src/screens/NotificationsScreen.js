import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

/**
 * In-app notifications screen for both Buyers and Sellers showing order requests,
 * confirmations, tracking updates, and review alerts.
 */
export default function NotificationsScreen({
  notifications = [],
  onBack,
  onMarkRead,
  onMarkAllRead,
}) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.headerTextCol}>
          <Text style={TYPOGRAPHY.h2}>Notifications</Text>
          <Text style={TYPOGRAPHY.caption}>
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </Text>
        </View>

        {unreadCount > 0 && onMarkAllRead ? (
          <CustomButton
            title="Mark all read"
            variant="secondary"
            size="sm"
            fullWidth={false}
            onPress={onMarkAllRead}
          />
        ) : null}
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={TYPOGRAPHY.h3}>No notifications yet</Text>
          <Text style={styles.emptySub}>
            Order requests, confirmations, tracking updates, and seller reviews
            will appear here.
          </Text>
        </View>
      ) : (
        <View style={styles.listStack}>
          {notifications.map((notif) => {
            const isUnread = !notif.read;
            return (
              <TouchableOpacity
                key={notif.id}
                activeOpacity={0.85}
                onPress={() => onMarkRead && onMarkRead(notif.id)}
                accessibilityRole="button"
                accessibilityLabel={notif.title}
                style={[styles.card, isUnread && styles.unreadCard]}
              >
                <View style={COMMON_STYLES.rowBetween}>
                  <Text style={TYPOGRAPHY.h3}>{notif.title}</Text>
                  {isUnread ? <View style={styles.unreadDot} /> : null}
                </View>
                <Text style={styles.messageText}>{notif.message}</Text>
                {notif.createdAtIso ? (
                  <Text style={styles.timeText}>
                    {notif.createdAtIso.slice(0, 16).replace('T', ' ')}
                  </Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.base,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerTextCol: {
    flex: 1,
  },
  emptyCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  emptySub: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  listStack: {
    gap: SPACING.sm + 2,
  },
  card: {
    ...COMMON_STYLES.card,
  },
  unreadCard: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
    backgroundColor: '#F3FAF4',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  messageText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
});
