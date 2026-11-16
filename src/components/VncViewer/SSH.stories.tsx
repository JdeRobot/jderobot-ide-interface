import type { Meta, StoryObj } from "@storybook/react-webpack5";
import SSHConsole from "./SSHConsole";

type Story = StoryObj<typeof SSHConsole>;

const meta: Meta<typeof SSHConsole> = {
  component: SSHConsole,
};

export default meta;

export const Main: Story = {
  render: () => (
    <div style={{ width: "100%", height: "50vh" }}>
      <SSHConsole visible />
    </div>
  ),
};
