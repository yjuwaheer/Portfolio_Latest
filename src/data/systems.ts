// What an app can be made for.
export type System = "android" | "mac" | "windows" | "linux";

// What to do with a file once it has downloaded.
export interface Steps {
  when: string;
  list: string[];
  why?: string;
}

export const SYSTEMS: Record<System, { name: string; steps: Steps }> = {
  android: {
    name: "Android",
    steps: {
      when: "When it has downloaded",
      list: [
        "Open the file from your downloads.",
        "If Android asks, allow your browser to install apps.",
        "Press Install.",
      ],
      why: "Android asks because the app isn't from the Play Store.",
    },
  },
  mac: {
    name: "Mac",
    steps: {
      when: "The first time you open it",
      list: [
        "Drag it into Applications, then open it. Your Mac will stop it.",
        "In System Settings, go to Privacy & Security.",
        "Press Open Anyway.",
      ],
      why: "Your Mac stops it because it isn't registered with Apple.",
    },
  },
  windows: {
    name: "Windows",
    steps: {
      when: "The first time you open it",
      list: [
        "Run the file. Windows may stop it.",
        "Press More info, then Run anyway.",
      ],
      why: "Windows does this with apps it doesn't know yet.",
    },
  },
  linux: {
    name: "Linux",
    steps: {
      when: "The first time you open it",
      list: [
        "In the properties of the file, allow it to run as a program.",
        "Open it.",
      ],
    },
  },
};

// For a phone app that was downloaded on a computer.
export const STEPS_FROM_COMPUTER: Steps = {
  when: "Then, on your phone",
  list: [
    "Send the file to your phone and open it.",
    "If Android asks, allow it to install apps.",
    "Press Install.",
  ],
  why: SYSTEMS.android.steps.why,
};
