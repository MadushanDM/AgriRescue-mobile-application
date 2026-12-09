import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import InputField from '../components/InputField';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';
import {
  SAFETY_DISCLAIMER,
  sendChatbotMessage,
} from '../services/geminiService';

const FARMER_PROMPTS = [
  'How should I price surplus tomatoes?',
  'Suggest rescue ideas for my listings',
  'Who might buy my produce?',
];

const BUYER_PROMPTS = [
  'What fresh produce is available?',
  'Meal ideas for rescued vegetables',
  'How do orders & pickup work?',
];

/**
 * Role-aware AI chatbot screen for both Buyers and Sellers (Farmers),
 * backed by the server-side Gemini /api/chat proxy with local assistant fallback.
 */
export default function AIChatScreen({
  userRole = 'Buyer',
  items = [],
  onBack,
}) {
  const isFarmer = userRole === 'Farmer';
  const quickPrompts = isFarmer ? FARMER_PROMPTS : BUYER_PROMPTS;

  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'assistant',
      source: 'local-assistant',
      text: isFarmer
        ? 'Hello! I am your AgriRescue Seller Assistant. Ask me about LKR pricing tips, surplus rescue ideas, or potential buyer categories for your harvest.'
        : 'Hello! I am your AgriRescue Buyer Assistant. Ask me about available produce, meal ideas for rescued food, or how order requests and pickups work.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (overrideText) => {
    const textToSend = String(
      overrideText !== undefined ? overrideText : inputText
    ).trim();
    if (!textToSend || sending) {
      return;
    }

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (overrideText === undefined) {
      setInputText('');
    }
    setSending(true);

    try {
      const response = await sendChatbotMessage({
        message: textToSend,
        role: userRole,
        items,
      });

      const assistantMsg = {
        id: `bot-${Date.now() + 1}`,
        sender: 'assistant',
        source: response.source,
        text: response.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now() + 1}`,
          sender: 'assistant',
          source: 'local-assistant',
          text: error.message || 'Could not get a response. Please try again.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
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

        <View style={styles.headerTextWrap}>
          <Text style={TYPOGRAPHY.h2}>AgriRescue AI Chat</Text>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>
              {isFarmer ? 'Seller / Farmer Assistant' : 'Buyer Assistant'}
            </Text>
          </View>
        </View>
      </View>

      {/* Safety Notice */}
      <View style={styles.noticeBar}>
        <Text style={styles.noticeText}>{SAFETY_DISCLAIMER}</Text>
      </View>

      {/* Quick Prompt Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.promptsScroll}
        contentContainerStyle={styles.promptsRow}
      >
        {quickPrompts.map((prompt) => (
          <TouchableOpacity
            key={prompt}
            activeOpacity={0.8}
            onPress={() => handleSend(prompt)}
            accessibilityRole="button"
            accessibilityLabel={prompt}
            style={styles.promptChip}
          >
            <Text style={styles.promptChipText}>{prompt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Chat Messages */}
      <ScrollView
        style={styles.messagesScroll}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <View
              key={msg.id}
              style={[
                styles.bubbleWrap,
                isUser ? styles.userBubbleWrap : styles.botBubbleWrap,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  isUser ? styles.userBubble : styles.botBubble,
                ]}
              >
                {!isUser ? (
                  <Text style={styles.sourceLabel}>
                    {msg.source === 'gemini-server'
                      ? 'Gemini Server'
                      : 'Local Assistant'}
                  </Text>
                ) : null}
                <Text
                  style={[
                    styles.bubbleText,
                    isUser ? styles.userBubbleText : styles.botBubbleText,
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Composer */}
      <View style={styles.composer}>
        <View style={styles.inputCol}>
          <InputField
            value={inputText}
            onChangeText={setInputText}
            placeholder={
              isFarmer
                ? 'Ask about pricing, rescue ideas, buyers...'
                : 'Ask about produce, recipes, orders...'
            }
            containerStyle={styles.composerInputWrap}
          />
        </View>
        <CustomButton
          title="Send"
          variant="primary"
          size="md"
          fullWidth={false}
          loading={sending}
          onPress={() => handleSend()}
          style={styles.sendButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.sm,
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
  headerTextWrap: {
    flex: 1,
    gap: 4,
  },
  noticeBar: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  noticeText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    lineHeight: 15,
  },
  promptsScroll: {
    maxHeight: 44,
    marginBottom: SPACING.xs,
  },
  promptsRow: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  promptChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  promptChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.base,
    gap: SPACING.sm + 2,
  },
  bubbleWrap: {
    flexDirection: 'row',
  },
  userBubbleWrap: {
    justifyContent: 'flex-end',
  },
  botBubbleWrap: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
    ...SHADOWS.soft,
  },
  sourceLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 3,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userBubbleText: {
    color: COLORS.white,
  },
  botBubbleText: {
    color: COLORS.text,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inputCol: {
    flex: 1,
  },
  composerInputWrap: {
    marginBottom: 0,
  },
  sendButton: {
    minWidth: 76,
  },
});
