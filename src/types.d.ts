// React 18 passes "inert" through to the page but its types do not know it yet.
declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    inert?: "";
  }
}

export {};
