/// <reference types="vite/client" />

declare module "*.MP3" {
  const src: string;
  export default src;
}

declare module "*.mp3" {
  const src: string;
  export default src;
}

declare module "*.wav" {
  const src: string;
  export default src;
}

declare module "*.lottie?url" {
  const src: string;
  export default src;
}
