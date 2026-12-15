declare module "virtual:work-previews" {
  const previews: Partial<Record<string, [digest: string, width: number, height: number, compactWidth?: number]>>;
  export default previews;
}
