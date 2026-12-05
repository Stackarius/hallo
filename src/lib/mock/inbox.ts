export type InboxMessage = {
  id: string;
  sender: string;
  body: string;
  otpCode: string | null;
  status: string;
  receivedAt: string;
};

export type InboxCall = {
  id: string;
  caller: string;
  status: string;
  durationSeconds: number;
  occurredAt: string;
};

export type ActiveNumber = {
  id: string;
  phoneNumber: string;
  countryCode: string;
  numberType: string;
  rentalMode: string;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  smsCount: number;
  callCount: number;
};

export type InboxData = {
  demo: boolean;
  activeNumber: ActiveNumber | null;
  messages: InboxMessage[];
  calls: InboxCall[];
};

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

export const demoInbox: InboxData = {
  demo: true,
  activeNumber: {
    id: "demo-number",
    phoneNumber: "+1 202 555 0148",
    countryCode: "US",
    numberType: "voice_sms",
    rentalMode: "dedicated",
    status: "active",
    startsAt: minutesAgo(60 * 24 * 3),
    endsAt: minutesAgo(-60 * 24 * 27),
    smsCount: 2,
    callCount: 1,
  },
  messages: [
    {
      id: "demo-msg-1",
      sender: "Google",
      body: "G-482913 is your Google verification code. Do not share it with anyone.",
      otpCode: "482913",
      status: "received",
      receivedAt: minutesAgo(2),
    },
    {
      id: "demo-msg-2",
      sender: "Telegram",
      body: "Your login code is 73542. Never give this code to anyone.",
      otpCode: "73542",
      status: "received",
      receivedAt: minutesAgo(18),
    },
  ],
  calls: [
    {
      id: "demo-call-1",
      caller: "Unknown caller",
      status: "missed",
      durationSeconds: 0,
      occurredAt: minutesAgo(60 * 26),
    },
  ],
};
