import type { Preview } from "@storybook/react";
import React from "react";
import { Provider } from "react-redux";
import { createAppStore } from "../src/simplecal/store";
import "../src/simplecal/styles/theme-default.css";
import "../src/simplecal/styles/simplecal.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    backgrounds: { disable: true },
  },
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Accent palette",
      defaultValue: "default",
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: "default", title: "Default" },
          { value: "warm", title: "Warm" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, ctx) => (
      <Provider store={createAppStore()}>
        <div data-widget="simplecal" data-theme={ctx.globals.theme}>
          <Story />
        </div>
      </Provider>
    ),
  ],
};

export default preview;
