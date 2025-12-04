/**
 * Notification Channels
 * 
 * Defines all supported notification delivery channels.
 * Users can enable/disable each channel independently per topic.
 * 
 * Example: A user might enable EMAIL for "New Offers" topic
 * but disable SMS for the same topic.
 */
export enum Channel {
  Email = 'EMAIL',       // Traditional email notifications
  SMS = 'SMS',           // Text message notifications
  Push = 'PUSH',         // Mobile push notifications
  InApp = 'IN_APP',      // In-application notifications
  Chat = 'CHAT',         // Chat/messaging platform notifications
  Whatsapp = 'WHATSAPP', // WhatsApp notifications
}
