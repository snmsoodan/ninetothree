import type { Meta, StoryObj } from "@storybook/react-vite";
import { SessionProvider } from "next-auth/react";

import { FeedbackForm } from "./FeedbackForm";

const signedIn = {
  user: { name: "Sam", email: "sam@example.com" },
  expires: "2099-01-01T00:00:00.000Z",
};

const meta: Meta<typeof FeedbackForm> = {
  title: "Settings/FeedbackForm",
  component: FeedbackForm,
  parameters: { layout: "padded", a11y: { manual: true } },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof FeedbackForm>;

export const SignedOut: Story = {
  decorators: [
    (Story) => (
      <SessionProvider session={null}>
        <Story />
      </SessionProvider>
    ),
  ],
};

export const SignedIn: Story = {
  decorators: [
    (Story) => (
      <SessionProvider session={signedIn}>
        <Story />
      </SessionProvider>
    ),
  ],
};
