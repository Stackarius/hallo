export type DashboardMessage = {
  id: string;
  sender: string;
  body: string;
  channel: string;
  otpCode: string | null;
  receivedAt: string;
};

export type DashboardActivation = {
  id: string;
  serviceName: string | null;
  serviceKey: string;
  countryCode: string;
  phoneNumber: string | null;
  status: string;
  otpCode: string | null;
  expiresAt: string | null;
  createdAt: string;
  messages: DashboardMessage[];
};

export type DashboardRental = {
  id: string;
  countryCode: string;
  numberType: string;
  phoneNumber: string | null;
  status: string;
  capabilities: string[];
  startsAt: string | null;
  endsAt: string | null;
  renewalCount: number;
  offerSlug: string | null;
  messages: DashboardMessage[];
};

export type DashboardData = {
  activations: DashboardActivation[];
  rentals: DashboardRental[];
};
