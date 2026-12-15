import type { Meta, StoryObj } from "@storybook/react-webpack5";
import SSHConsole from './../src/components/VncViewer/SSHConsole.tsx';

type Story = StoryObj<typeof SSHConsole>;

const meta: Meta<typeof SSHConsole> = {
  component: SSHConsole,
};

export default meta;

export const Main: Story = {
  render: () => (
    <div style={{ width: "100vw", height: "50vh" }}>
      <SSHConsole />
    </div>
  ),
};
