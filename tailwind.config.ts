import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rosewood: "#753951",
        coral: "#a74c66",
        mint: "#416d4e",
        ink: "#29232a",
        cloud: "#fbf9f6",
        plum: "#53344e",
        paper: "#fffdfb",
        petal: "#f1e4eb",
        sage: "#e4ede3",
        line: "#e9dfdf"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(38, 38, 43, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
